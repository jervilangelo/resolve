/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import { browser, type Browser } from 'wxt/browser';
import {
  BANTAY_REPOSITORY,
  EXPANDED_ASSET,
  MAX_ASSET_BYTES,
  MAX_EXPANDED_BYTES,
  PROTECTION_RULESET,
  VERSION,
  assetName,
  isNewer,
  dynamicRuleStart,
  expandedAsset,
  object,
  parseEntries,
  parseExpanded,
  parseIndex,
  protectionRules,
  verifiedText,
} from './bantaydns';
import type { Coverage, Dataset, VerifiedEntries } from './bantaydns';
import type { PrivateStore } from './private-store';

const RELEASE_API = 'https://api.github.com/repos/jervilangelo/bantaydns/releases/latest';
const STORE_KEY = 'bantaydnsEnforcement';
const LEGACY_KEY = 'bantaydnsSnapshot';
export const BANTAYDNS_ALARM = 'bantaydns-release-check';
const ASSET_CDN = 'https://release-assets.githubusercontent.com';

type Dnr = Pick<
  typeof browser.declarativeNetRequest,
  'updateDynamicRules' | 'getEnabledRulesets' | 'updateEnabledRulesets'
> & {
  getDynamicRules(filter: { ruleIds: number[] }): Promise<Browser.declarativeNetRequest.Rule[]>;
};
export type ProtectionVersion = Pick<Dataset, 'version' | 'updatedAt'> & { coverage: Coverage };
interface Installed extends ProtectionVersion {
  slot: 0 | 1;
  ruleCount: number;
}
interface Snapshot {
  active?: Installed;
  pending?: Installed;
}

export async function bundledProtection(): Promise<ProtectionVersion> {
  const response = await fetch(new URL('bantaydns-version.json', browser.runtime.getURL('/')));
  if (!response.ok) throw new Error('Bundled BantayDNS metadata is unavailable');
  return (await response.json()) as ProtectionVersion;
}

async function download(url: string, limit: number, allowAssetCdn = false) {
  const response = await fetch(url, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    redirect: allowAssetCdn ? 'follow' : 'error',
    signal: AbortSignal.timeout(limit > MAX_ASSET_BYTES ? 180_000 : 20_000),
  });
  const origin = new URL(response.url).origin;
  if (
    !response.ok ||
    !response.body ||
    (origin !== new URL(url).origin && (!allowAssetCdn || origin !== ASSET_CDN)) ||
    Number(response.headers.get('content-length')) > limit
  ) {
    throw new Error('BantayDNS download rejected');
  }
  const reader = response.body.getReader();
  const bytes = new Uint8Array(limit);
  let length = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return bytes.subarray(0, length);
    if (length + value.length > limit) {
      await reader.cancel();
      throw new Error('BantayDNS download exceeds its size limit');
    }
    bytes.set(value, length);
    length += value.length;
  }
}

export async function fetchBantayRelease(current: string): Promise<Dataset | undefined> {
  const bytes = await download(RELEASE_API, MAX_ASSET_BYTES);
  const release = object(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)));
  const version = release.tag_name;
  if (
    release.draft !== false ||
    release.prerelease !== false ||
    typeof version !== 'string' ||
    !VERSION.test(version) ||
    !Array.isArray(release.assets)
  ) {
    throw new Error('Unsupported BantayDNS release');
  }
  if (!isNewer(version, current)) return undefined;
  const assets = release.assets.map(object);
  const fetchAsset = async (
    name: string,
    expected?: { bytes: number; sha256: string },
    limit = MAX_ASSET_BYTES,
  ) => {
    const url = BANTAY_REPOSITORY + '/releases/download/' + version + '/' + name;
    const asset = assets.find((item) => item.name === name);
    const digest = asset?.digest;
    const size = asset?.size;
    if (
      asset?.state !== 'uploaded' ||
      asset.browser_download_url !== url ||
      typeof digest !== 'string' ||
      !/^sha256:[a-f0-9]{64}$/.test(digest) ||
      typeof size !== 'number' ||
      !Number.isInteger(size) ||
      size < 1 ||
      size > limit ||
      (expected && (expected.bytes !== size || 'sha256:' + expected.sha256 !== digest))
    ) {
      throw new Error('Unverified BantayDNS release asset');
    }
    const raw = await download(url, size, true);
    if (raw.length !== size) throw new Error('BantayDNS asset size mismatch');
    return verifiedText(raw, digest.slice(7));
  };
  const rawIndex: unknown = JSON.parse(await fetchAsset('website.json'));
  const index = parseIndex(rawIndex, version);
  const expanded = expandedAsset(rawIndex);
  const verified: VerifiedEntries = { adult: [], gambling: [] };
  for (const asset of index.assets) {
    verified[asset.category] = parseEntries(
      await fetchAsset(assetName(asset.category), asset),
      asset.count,
    );
  }
  const domains = parseExpanded(
    await fetchAsset(EXPANDED_ASSET, expanded, MAX_EXPANDED_BYTES),
    expanded.count,
    verified,
  );
  return { version, updatedAt: index.updatedAt, expanded: domains };
}

async function readSnapshot(store: PrivateStore): Promise<Snapshot> {
  return ((await store.get(STORE_KEY)) as Snapshot | undefined) ?? {};
}

function ids(installed: Installed) {
  const start = dynamicRuleStart(installed.slot);
  return Array.from({ length: installed.ruleCount }, (_, index) => start + index);
}

async function installedSnapshot(dnr: Dnr, snapshot: Snapshot): Promise<Installed | undefined> {
  // Each replacement uses a fresh ID range. Only the browser's atomic transaction can
  // create these IDs. Probe the endpoints without copying million-host rules into JS.
  const candidates = [snapshot.pending, snapshot.active].filter(
    (candidate) => candidate !== undefined,
  );
  const markers = candidates.flatMap(({ slot, ruleCount }) => {
    const first = dynamicRuleStart(slot);
    return [first, first + ruleCount - 1];
  });
  if (!markers.length) return undefined;
  const installed = new Set((await dnr.getDynamicRules({ ruleIds: markers })).map(({ id }) => id));
  return candidates.find(({ slot, ruleCount }) => {
    const first = dynamicRuleStart(slot);
    return installed.has(first) && installed.has(first + ruleCount - 1);
  });
}

export async function protectionStatus(
  dnr: Dnr,
  store: PrivateStore,
  bundled: ProtectionVersion,
): Promise<ProtectionVersion | undefined> {
  const [snapshot, enabled] = await Promise.all([readSnapshot(store), dnr.getEnabledRulesets()]);
  return enabled.includes(PROTECTION_RULESET) ? bundled : installedSnapshot(dnr, snapshot);
}

export function createProtectionUpdater(
  dnr: Dnr,
  store: PrivateStore,
  bundled: () => Promise<ProtectionVersion>,
  fetchRelease = fetchBantayRelease,
) {
  let running: Promise<void> | undefined;

  async function sync(checkRelease: boolean) {
    const base = await bundled();
    const snapshot = await readSnapshot(store);
    const installed = await installedSnapshot(dnr, snapshot);
    const active = installed && isNewer(installed.version, base.version) ? installed : undefined;
    const enabled = (await dnr.getEnabledRulesets()).includes(PROTECTION_RULESET);
    if (active && enabled) {
      await dnr.updateEnabledRulesets({ disableRulesetIds: [PROTECTION_RULESET] });
    } else if (!active && !enabled) {
      await dnr.updateEnabledRulesets({ enableRulesetIds: [PROTECTION_RULESET] });
    }
    if (!active && installed) await dnr.updateDynamicRules({ removeRuleIds: ids(installed) });
    if (snapshot.pending || snapshot.active !== active) await store.set(STORE_KEY, { active });
    // The original Philippine-only updater used IDs 200000–200799. Retire those rules
    // after enabling an expanded snapshot so a removed hostname can become accessible.
    if (await store.get(LEGACY_KEY)) {
      await dnr.updateDynamicRules({
        removeRuleIds: Array.from({ length: 800 }, (_, i) => 200_000 + i),
      });
      await store.remove(LEGACY_KEY);
    }
    if (!checkRelease) return;
    const current = active?.version ?? base.version;
    const next = await fetchRelease(current);
    if (!next || !isNewer(next.version, current)) return;
    const slot = active?.slot === 0 ? 1 : 0;
    const addRules = protectionRules(next, true, slot, import.meta.env.FIREFOX);
    const coverage = {
      available: next.expanded.available,
      enforced: next.expanded.enforced,
      counts: next.expanded.counts,
    };
    const pending: Installed = {
      slot,
      ruleCount: addRules.length,
      version: next.version,
      updatedAt: next.updatedAt,
      coverage,
    };
    await store.set(STORE_KEY, { active, pending });
    await dnr.updateDynamicRules({ removeRuleIds: active ? ids(active) : [], addRules });
    if (!active) await dnr.updateEnabledRulesets({ disableRulesetIds: [PROTECTION_RULESET] });
    await store.set(STORE_KEY, { active: pending });
  }

  return (checkRelease: boolean) => {
    running ??= sync(checkRelease).finally(() => {
      running = undefined;
    });
    return running;
  };
}
