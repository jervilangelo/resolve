/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';
import {
  PROTECTION_RULESET,
  assetName,
  expandedAsset,
  parseEntries,
  parseExpanded,
  parseIndex,
  protectionRules,
} from './lib/bantaydns';
import type { VerifiedEntries } from './lib/bantaydns';
import { FOCUS_MODE_BLOCKLIST, SERVICES, normalizedDomains } from './lib/blocklists';

normalizedDomains([
  ...FOCUS_MODE_BLOCKLIST,
  ...Object.values(SERVICES).flatMap(({ domains, except }) => [...domains, ...(except ?? [])]),
]);
const ruleFile = 'default-protection.json';
const version = 'dataset-2026.12.02.6';
const pinnedDir = 'data/bantaydns';
function pinnedFile(name: string, sha256: string, size?: number) {
  const bytes = readFileSync(path.join(pinnedDir, name));
  if (
    (size !== undefined && bytes.length !== size) ||
    createHash('sha256').update(bytes).digest('hex') !== sha256
  ) {
    throw new Error(`Pinned BantayDNS asset failed verification: ${name}`);
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}
const publishedIndex: unknown = JSON.parse(
  pinnedFile('website.json', '239ae0b46167ceb860efd9e4cd9a200a1f4c8b5fa5e5b074e2f355552792ac1e'),
);
const index = parseIndex(publishedIndex, version);
const { updatedAt } = index;
const verified: VerifiedEntries = { adult: [], gambling: [] };
for (const asset of index.assets) {
  verified[asset.category] = parseEntries(
    pinnedFile(assetName(asset.category), asset.sha256, asset.bytes),
    asset.count,
  );
}
const expanded = expandedAsset(publishedIndex);
const csv = gunzipSync(readFileSync(path.join(pinnedDir, 'expanded-combined.csv.gz')), {
  maxOutputLength: expanded.bytes,
});
if (
  csv.length !== expanded.bytes ||
  createHash('sha256').update(csv).digest('hex') !== expanded.sha256
) {
  throw new Error('Pinned expanded BantayDNS asset failed verification');
}
const { groups, ...coverage } = parseExpanded(csv.toString('utf8'), expanded.count, verified);
const dataset = { version, updatedAt, expanded: { ...coverage, groups } };
const dataLicense = pinnedFile(
  'license-bantaydns-data.txt',
  'a2010f343487d3f7618affe54f789f5487602331c0a8d03f49e9a7c547cf0499',
);
const dataAttribution = pinnedFile(
  'ATTRIBUTION.md',
  '41c76c3cbc340f59d7873e43fb98bad9777f80d84fe3f6fa3934afa2736d5d85',
);

const icons = {
  16: 'icon/icon-16.png',
  32: 'icon/icon-32.png',
  48: 'icon/icon-48.png',
  96: 'icon/icon-96.png',
  128: 'icon/icon-128.png',
};

const BANNER =
  '/*! Resolve. Copyright © Jervil Angelo De Leon. All rights reserved. Proprietary; see NOTICE.txt. */';

/** Prepends the ownership notice to every emitted script, once the files are written. */
function ownershipBanner() {
  return {
    name: 'resolve-ownership-banner',
    enforce: 'post' as const,
    writeBundle(options: { dir?: string }, bundle: Record<string, { type: string }>) {
      for (const [name, file] of Object.entries(bundle)) {
        if (file.type !== 'chunk' || !options.dir) continue;
        const target = path.join(options.dir, name);
        const code = readFileSync(target, 'utf8');
        if (!code.startsWith(BANNER)) writeFileSync(target, `${BANNER}\n${code}`);
      }
    },
  };
}

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifestVersion: 3,
  vite: () => ({
    plugins: [tailwindcss(), ownershipBanner()],
  }),
  hooks: {
    'build:publicAssets': (wxt, files) => {
      const bundledRules = protectionRules(dataset, false, 0, wxt.config.browser === 'firefox');
      files.push(
        { relativeDest: ruleFile, contents: JSON.stringify(bundledRules) },
        {
          relativeDest: 'bantaydns-version.json',
          contents: JSON.stringify({ version, updatedAt, coverage }),
        },
        { relativeDest: 'bantaydns/LICENSE-DATA.txt', contents: dataLicense },
        { relativeDest: 'bantaydns/ATTRIBUTION.md', contents: dataAttribution },
        ...(
          [
            [
              'expanded-attribution.txt',
              '07e898666f36a838a325d11ecb2500841946de3265e2f772b0cbb994637aa91b',
            ],
            [
              'license-hosts-vn-mit.txt',
              'cc2838265743cf60eba810025e50f880cccf24e5a17768533b7f8cc5c0dc7e67',
            ],
            [
              'license-blocklist-project-unlicense.txt',
              '6b0382b16279f26ff69014300541967a356a666eb0b91b422f6862f6b7dad17e',
            ],
          ] as const
        ).map(([name, sha256]) => ({
          relativeDest: 'bantaydns/' + name,
          contents: pinnedFile(name, sha256),
        })),
      );
    },
  },
  manifest: ({ browser, mode }) => ({
    name: 'Resolve',
    author: 'Jervil Angelo De Leon',
    // Shown on the browser's extensions page (Chrome allows up to 132 characters).
    description:
      'Free Christian browser extension with BantayDNS website blocking, on-device AI Blur, and a Focus timer. No account required.',
    permissions: [
      'declarativeNetRequest',
      'alarms',
      ...(browser === 'firefox' ? [] : ['scripting', 'offscreen']),
    ],
    host_permissions: ['<all_urls>'],
    declarative_net_request: {
      rule_resources: [{ id: PROTECTION_RULESET, enabled: true, path: ruleFile }],
    },
    web_accessible_resources: [
      { resources: ['blocked.html', 'focus.html'], matches: ['<all_urls>'] },
    ],
    // Keep the unpacked IDs stable so existing installations retain local settings.
    ...(mode === 'development' && { key: readFileSync('dev-key.pub.txt', 'utf8').trim() }),
    ...(mode === 'beta' && { key: readFileSync('beta-key.pub.txt', 'utf8').trim() }),
    ...(browser === 'firefox' && {
      browser_specific_settings: {
        gecko: {
          strict_min_version: '140.0',
          data_collection_permissions: {
            required: ['none'],
          },
        },
      },
    }),
    icons,
    action: { default_title: 'Resolve', default_icon: { 16: icons[16], 32: icons[32] } },
  }),
});
