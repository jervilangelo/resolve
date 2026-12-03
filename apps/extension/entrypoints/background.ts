/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import { browser } from 'wxt/browser';
import { defineBackground } from 'wxt/utils/define-background';
import {
  BANTAYDNS_ALARM,
  bundledProtection,
  createProtectionUpdater,
} from '@/lib/bantaydns-updates';
import { FOCUS_PAGE, FOCUS_RULE_ID, type FocusRule, createFocus } from '@/lib/focus';
import { createFilterController } from '@/lib/media/controller';
import { createMediaEngine } from '@/lib/media/engine';
import {
  type ContentRequest,
  type ContentResponseMap,
  contentRequestSchema,
} from '@/lib/media/protocol';
import {
  classifyOffscreen,
  hasSiteAccess,
  scriptRegistration,
  supportsMediaFilter,
} from '@/lib/media/registration';
import { type Request, type ResponseMap, isExtensionPage, parseRequest } from '@/lib/messages';
import { privateStore } from '@/lib/private-store';

const FOCUS_END_ALARM = 'focus-end';
let focusEndTimer: ReturnType<typeof setTimeout> | undefined;

// Typed as always present, but absent where the browser lacks declarativeNetRequest.
const dnrApi = (browser as { declarativeNetRequest?: typeof browser.declarativeNetRequest })
  .declarativeNetRequest;

const focus = createFocus({
  dnr: dnrApi
    ? {
        getRules: () => dnrApi.getDynamicRules({ ruleIds: [FOCUS_RULE_ID] }),
        update: (removeRuleIds: number[], addRules: FocusRule[]) =>
          dnrApi.updateDynamicRules({ removeRuleIds, addRules }),
      }
    : null,
  store: privateStore,
  hasSiteAccess,
  notify: () => {
    // No page open is the normal case; nothing to deliver then.
    browser.runtime.sendMessage({ type: 'focus/changed' }).catch(() => undefined);
  },
  now: () => Date.now(),
  // The alarm survives worker suspension and restarts; while the worker is awake a timer also
  // ends the session on the second (alarms may run up to a minute late).
  scheduleEnd: async (at) => {
    clearTimeout(focusEndTimer);
    await browser.alarms.clear(FOCUS_END_ALARM);
    if (at === null) return;
    await browser.alarms.create(FOCUS_END_ALARM, { when: at });
    focusEndTimer = setTimeout(
      () => void focus.reconcile().catch(() => undefined),
      Math.max(0, at - Date.now()) + 50,
    );
  },
  // Rules apply to new navigations only; tabs already on a newly blocked site move to the page.
  closeOpenTabs: async (patterns, except) => {
    if (!(await hasSiteAccess())) return;
    // `from=open`: going back would only return to the blocked site, so the page hides "Go back".
    const page = `${browser.runtime.getURL(FOCUS_PAGE)}?from=open`;
    const excepted = (url = '') => {
      const host = URL.canParse(url) ? new URL(url).hostname : '';
      return except.some((d) => host === d || host.endsWith(`.${d}`));
    };
    const tabs = await browser.tabs.query({ url: patterns });
    await Promise.allSettled(
      tabs
        .filter((tab) => tab.id !== undefined && !excepted(tab.url))
        .map((tab) => browser.tabs.update(tab.id, { url: page })),
    );
  },
});

const filter = createFilterController({
  store: privateStore,
  supported: supportsMediaFilter(),
  hasSiteAccess,
  registration: scriptRegistration,
});
const media = createMediaEngine({
  classify: classifyOffscreen,
  sensitivity: async () => (await filter.settings()).sensitivity,
});

const handlers: {
  [K in Request['type']]: (request: Extract<Request, { type: K }>) => Promise<ResponseMap[K]>;
} = {
  'filter/get': () => filter.state(),
  'filter/set': (request) => filter.update(request.settings),
  'focus/get': () => focus.state(),
  'focus/start': (request) => focus.start(request.minutes, request.optional),
  'focus/end': () => focus.end(),
  'focus/configure': (request) =>
    focus.configure(request.optional, request.minutes, request.customDomains),
};

/** The only requests content scripts (which run inside web pages) can make. */
const contentHandlers: {
  [K in ContentRequest['type']]: (
    request: Extract<ContentRequest, { type: K }>,
  ) => Promise<ContentResponseMap[K]>;
} = {
  'media/config': async () => {
    const { settings, status } = await filter.status();
    return { enabled: status === 'on', unverifiable: settings.unverifiable };
  },
  'media/classify': async (request) => {
    // A page script cannot reach this, but a page left open after the filter was turned off can.
    if (!(await filter.settings()).enabled) return { verdict: 'show' };
    return { verdict: await media.verdict(request.source) };
  },
};

function handleContent(request: ContentRequest): Promise<unknown> {
  const handler = contentHandlers[request.type] as (r: ContentRequest) => Promise<unknown>;
  return handler(request);
}

function handle(request: Request): Promise<unknown> {
  const handler = handlers[request.type] as (r: Request) => Promise<unknown>;
  return handler(request);
}

export default defineBackground(() => {
  // Dynamic rules and IndexedDB survive extension updates. Remove retired cloud state
  // The retired IDs end at 99,999. Focus and BantayDNS own separate ranges above it.
  const cleanup = async () => {
    if (await privateStore.get('cloudRetirementComplete')) return;
    if (dnrApi) {
      const rules = await dnrApi.getDynamicRules();
      const removeRuleIds = rules.filter(({ id }) => id >= 1 && id <= 99_999).map(({ id }) => id);
      if (removeRuleIds.length) await dnrApi.updateDynamicRules({ removeRuleIds });
    }
    await Promise.all([
      browser.alarms.clear('rules-sync'),
      browser.alarms.clear('installation-checkin'),
      ...[
        'session',
        'pendingRevocations',
        'protection',
        'protectionFailure',
        'alertCooldowns',
        'installAlerts',
        'installation',
        'installationRevocations',
        'installationPending',
      ].map((key) => privateStore.remove(key)),
    ]);
    try {
      await browser.runtime.setUninstallURL('');
    } catch (error) {
      console.error('Could not clear the legacy uninstall URL', error);
    }
    await privateStore.set('cloudRetirementComplete', true);
  };
  // Reloading an unpacked extension can skip the update event. Check on worker startup and
  // record completion only after cleanup succeeds so the next start can retry.
  void cleanup().catch(console.error);

  if (dnrApi) {
    const sync = createProtectionUpdater(dnrApi, privateStore, bundledProtection);
    // Browsers may clear alarms on restart. Recreate the schedule if it is missing.
    const start = async () => {
      const missing = !(await browser.alarms.get(BANTAYDNS_ALARM));
      if (missing) await browser.alarms.create(BANTAYDNS_ALARM, { periodInMinutes: 24 * 60 });
      await sync(missing);
    };
    void start().catch(console.error);
    browser.alarms.onAlarm.addListener((alarm) => {
      if (alarm.name === BANTAYDNS_ALARM) void sync(true).catch(console.error);
    });
  }

  // Focus Mode is local and needs no account: restore its rules on every worker start, and switch
  // between the Focus page and a plain block when site access is granted or withdrawn.
  void focus.reconcile().catch(() => undefined);
  browser.runtime.onStartup.addListener(() => void focus.reconcile().catch(() => undefined));
  browser.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === FOCUS_END_ALARM) void focus.reconcile().catch(() => undefined);
  });
  // Any site-access change can add or remove access to the Focus sites (e.g. <all_urls>).
  const onFocusAccess = (change: { origins?: string[] }) => {
    if (change.origins?.length) void focus.reconcile().catch(() => undefined);
  };
  browser.permissions.onAdded.addListener(onFocusAccess);
  browser.permissions.onRemoved.addListener(onFocusAccess);

  // The filter's content script registration persists across sessions; keep it in step with the
  // settings and with site access, which the user can withdraw in the browser at any time.
  void filter.reconcile().catch(() => undefined);
  if (supportsMediaFilter()) {
    const onAccessChange = (change: { origins?: string[] }) => {
      if (change.origins?.length) {
        void filter.reconcile().catch(() => undefined);
      }
    };
    browser.permissions.onAdded.addListener(onAccessChange);
    browser.permissions.onRemoved.addListener(onAccessChange);
  }

  browser.runtime.onMessage.addListener((message: unknown, sender, sendResponse) => {
    if (sender.id !== browser.runtime.id) return;
    // Content scripts (sender.tab, a web page's URL) get the narrow media vocabulary only.
    if (sender.tab && !isExtensionPage(sender.url, browser.runtime.getURL('/'))) {
      const request = contentRequestSchema.safeParse(message);
      if (!request.success) return;
      handleContent(request.data).then(sendResponse, () => {
        sendResponse(undefined);
      });
      return true;
    }
    // Otherwise only this extension's own pages; content scripts share the sender ID, not the origin.
    if (!isExtensionPage(sender.url, browser.runtime.getURL('/'))) return;
    const request = parseRequest(message);
    if (!request) return;
    handle(request).then(sendResponse, () => {
      sendResponse(undefined);
    });
    return true; // keep the channel open for the asynchronous response
  });
});
