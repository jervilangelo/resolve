/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import { createHash } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Browser } from 'wxt/browser';
import {
  BANTAY_REPOSITORY,
  parseEntries,
  parseExpanded,
  protectionRules,
  verifiedText,
} from './bantaydns';
import type { Dataset } from './bantaydns';
import { createProtectionUpdater, fetchBantayRelease, protectionStatus } from './bantaydns-updates';
import { FOCUS_RULE_ID } from './focus';

const base = {
  version: 'dataset-2026.12.02.6',
  updatedAt: '2026-12-02T07:29:00Z',
  coverage: { available: 2, enforced: 2, counts: { adult: 1, gambling: 1 } },
};
const revised = { version: 'dataset-2026.12.02.7', updatedAt: '2026-12-02T08:29:00Z' };
const record = (domain: string, match_scope = 'exact-host') =>
  JSON.stringify({ domain, match_scope, source_ids: ['bantaydns-philippine-verified'] });
const adult = record('adult.example');
const gambling = record('bet.example', 'subtree');
const verified = { adult: parseEntries(adult, 1), gambling: parseEntries(gambling, 1) };
const csv =
  'domain,match_scope,source_ids\nadult.example,exact-host,bantaydns-philippine-verified\nbet.example,domain-subtree,bantaydns-philippine-verified\n';
const snapshot: Dataset = { ...revised, expanded: parseExpanded(csv, 2, verified) };

afterEach(() => vi.unstubAllGlobals());

describe('BantayDNS dataset', () => {
  it('normalizes, deduplicates and preserves approved hostname scopes', () => {
    expect(
      parseEntries([adult, record('ADULT.Example.'), record('accounts.youtube.com')].join('\n'), 3),
    ).toEqual(verified.adult);
    const [exact, , tree] = protectionRules(snapshot);
    const exactFilter = exact?.condition.regexFilter;
    if (!exactFilter) throw new Error('Missing exact-host filter');
    const exactPattern = new RegExp(exactFilter);
    expect(exact.condition.requestDomains).toEqual(['adult.example']);
    expect(tree?.condition.requestDomains).toEqual(['bet.example']);
    expect(tree?.condition.regexFilter).toBeUndefined();
    expect(exactPattern.test('https://adult.example.:8080/path')).toBe(true);
    expect(exactPattern.test('https://other.adult.example/')).toBe(false);
    expect(exactPattern.test('https://adult.example@legitimate.example/')).toBe(false);
    const [firefoxExact, , firefoxTree] = protectionRules(snapshot, false, 0, true);
    const foxHost = firefoxExact?.condition.regexFilter;
    const foxTree = firefoxTree?.condition.regexFilter;
    if (!foxHost || !foxTree) throw new Error('Missing Firefox hostname filters');
    expect(new RegExp(foxHost).test('https://adult.example./')).toBe(true);
    expect(new RegExp(foxHost).test('https://unlisted.adult.example/')).toBe(false);
    expect(new RegExp(foxTree).test('https://sub.bet.example./')).toBe(true);
  });

  it('rejects unsupported scopes, unapproved sources and unsafe hostnames', () => {
    for (const invalid of [
      record('github.io', 'subtree'),
      record('https://example.com'),
      record('adult.example', 'prefix'),
      adult.replace('bantaydns-philippine-verified', 'pending'),
      record('google.com', 'subtree'),
    ]) {
      expect(() => parseEntries(invalid, 1)).toThrow();
    }
    expect(() => parseEntries(adult, 2)).toThrow();
  });

  it('authenticates the release index and scoped assets before returning a snapshot', async () => {
    const files = new Map<string, string>();
    function asset(name: string, contents: string) {
      const url = BANTAY_REPOSITORY + '/releases/download/' + revised.version + '/' + name;
      files.set(url, contents);
      const sha256 = createHash('sha256').update(contents).digest('hex');
      const bytes = Buffer.byteLength(contents);
      return {
        name,
        bytes,
        sha256,
        size: bytes,
        state: 'uploaded',
        digest: 'sha256:' + sha256,
        browser_download_url: url,
      };
    }
    const assets = [
      asset('philippine-adult.jsonl', adult),
      asset('philippine-gambling.jsonl', gambling),
    ];
    const expanded = asset('expanded-combined.csv', csv);
    const datasets = Object.fromEntries(
      assets.map((row) => [
        row.name.replace('.jsonl', ''),
        { count: 1, formats: { jsonl: { ...row, count: 1, scope: 'explicit' } } },
      ]),
    );
    const index = asset(
      'website.json',
      JSON.stringify({
        version: revised.version,
        updated_at: revised.updatedAt,
        datasets: {
          ...datasets,
          'expanded-combined': {
            count: 2,
            formats: { csv: { ...expanded, count: 2, scope: 'explicit' } },
          },
        },
      }),
    );
    const latest = 'https://api.github.com/repos/jervilangelo/bantaydns/releases/latest';
    files.set(
      latest,
      JSON.stringify({
        tag_name: revised.version,
        draft: false,
        prerelease: false,
        assets: [index, expanded, ...assets],
      }),
    );
    const fetchMock = vi.fn((url: string) => {
      const response = new Response(files.get(url));
      Object.defineProperty(response, 'url', { value: url });
      return Promise.resolve(response);
    });
    vi.stubGlobal('fetch', fetchMock);
    expect(await fetchBantayRelease(base.version)).toEqual(snapshot);
    fetchMock.mockClear();
    expect(await fetchBantayRelease(revised.version)).toBeUndefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [adultAsset] = assets;
    if (!adultAsset) throw new Error('Missing test asset');
    files.set(adultAsset.browser_download_url, adult.replace('adult', 'other'));
    await expect(fetchBantayRelease(base.version)).rejects.toThrow('checksum');
    await expect(verifiedText(new Uint8Array([0xff]), '0'.repeat(64))).rejects.toThrow();
  });

  it('reports policy exclusions and keeps both categories', () => {
    const extra = 'youtube.com,exact-host,blocklist-project-adult\n';
    expect(parseExpanded(csv + extra, 3, verified)).toMatchObject({
      available: 3,
      enforced: 2,
      counts: { adult: 1, gambling: 1 },
    });
  });
});

it('keeps verified rules and the Focus rule through quota rejection, offline startup and recovery', async () => {
  const values = new Map<string, unknown>();
  const store = {
    get: (key: string) => Promise.resolve(values.get(key)),
    set: (key: string, value: unknown) => {
      values.set(key, value);
      return Promise.resolve();
    },
    remove: vi.fn(),
    update: vi.fn(),
  };
  const focusRule: Browser.declarativeNetRequest.Rule = {
    id: FOCUS_RULE_ID,
    priority: 1,
    action: { type: 'block' },
    condition: { requestDomains: ['focus.example'], resourceTypes: ['main_frame'] },
  };
  let rules = [focusRule];
  let enabled = ['default-protection'];
  const dnr = {
    getDynamicRules: ({ ruleIds }: { ruleIds?: number[] } = {}) =>
      Promise.resolve(ruleIds ? rules.filter(({ id }) => ruleIds.includes(id)) : rules),
    getEnabledRulesets: () => Promise.resolve(enabled),
    updateEnabledRulesets: vi.fn(({ disableRulesetIds }: { disableRulesetIds?: string[] }) => {
      enabled = disableRulesetIds ? [] : ['default-protection'];
      return Promise.resolve();
    }),
    updateDynamicRules: vi.fn(
      ({
        addRules = [],
        removeRuleIds = [],
      }: {
        addRules?: Browser.declarativeNetRequest.Rule[];
        removeRuleIds?: number[];
      }) => {
        rules = [...rules.filter(({ id }) => !removeRuleIds.includes(id)), ...addRules];
        return Promise.resolve();
      },
    ),
  };
  const fetchRelease = vi.fn<() => Promise<Dataset>>().mockResolvedValue(snapshot);
  const sync = createProtectionUpdater(dnr, store, () => Promise.resolve(base), fetchRelease);

  dnr.updateDynamicRules.mockRejectedValueOnce(new Error('quota'));
  await expect(sync(true)).rejects.toThrow('quota');
  expect(await protectionStatus(dnr, store, base)).toEqual(base);
  expect(rules).toEqual([focusRule]);

  // Simulate a stop after dynamic rules commit but before static rules or IndexedDB switch.
  dnr.updateEnabledRulesets.mockRejectedValueOnce(new Error('worker interrupted'));
  await expect(sync(true)).rejects.toThrow('worker interrupted');
  expect(enabled).toEqual(['default-protection']);
  await sync(false);
  expect(await protectionStatus(dnr, store, base)).toMatchObject(revised);
  expect(enabled).toEqual([]);
  expect(rules).toContain(focusRule);

  fetchRelease.mockRejectedValueOnce(new Error('offline'));
  await expect(sync(true)).rejects.toThrow('offline');
  expect(await protectionStatus(dnr, store, base)).toMatchObject(revised);
  expect(rules).toContain(focusRule);

  const next: Dataset = {
    ...snapshot,
    version: 'dataset-2026.12.02.8',
    expanded: parseExpanded(
      csv.replace(
        'adult.example,exact-host,bantaydns-philippine-verified',
        'added.example,exact-host,blocklist-project-adult',
      ),
      2,
      verified,
    ),
  };
  fetchRelease.mockResolvedValueOnce(next);
  await sync(true);
  expect(await protectionStatus(dnr, store, base)).toMatchObject({ version: next.version });
  const domains = rules.flatMap((rule) => rule.condition.requestDomains ?? []);
  expect(domains).toContain('added.example');
  expect(domains).not.toContain('adult.example');
  expect(rules).toContain(focusRule);
});
