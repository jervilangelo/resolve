/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import {
  coveredBy,
  ESSENTIAL_DOMAINS,
  essentialFor,
  essentialsUnder,
  normalizeDomain,
} from '@resolve/domain-policy';
import type { Browser } from 'wxt/browser';
import { SERVICES } from './blocklists';

export const PROTECTION_RULESET = 'default-protection';
export const BANTAY_REPOSITORY = 'https://github.com/jervilangelo/bantaydns';
export const CATEGORIES = ['adult', 'gambling'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Entry {
  domain: string;
  scope: 'exact-host' | 'subtree';
}

export interface Dataset {
  version: string;
  updatedAt: string;
  expanded: ExpandedDomains;
}

export type VerifiedEntries = Record<Category, Entry[]>;

interface ExpandedDomains extends Coverage {
  groups: Record<string, string[]>;
}

export interface Coverage {
  available: number;
  enforced: number;
  counts: Record<Category, number>;
}

export const EXPANDED_ASSET = 'expanded-combined.csv';
export const MAX_EXPANDED_BYTES = 100 * 1024 * 1024;
const BATCH_SIZE = 5_000;
const MAX_BATCH_RULES = 1_000;
export const VERSION = /^dataset-\d{4}\.\d{2}\.\d{2}\.[1-9]\d{0,5}$/;
export const MAX_ASSET_BYTES = 256 * 1024;
const SHA256 = /^[a-f0-9]{64}$/;
const RELEASE_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
const SOURCE = 'bantaydns-philippine-verified';
const DYNAMIC_START = 202_000;
const MAX_VERIFIED_COUNT = 4_000;

export const dynamicRuleStart = (slot: 0 | 1) => DYNAMIC_START + slot * MAX_BATCH_RULES;

export const assetName = (category: Category) => 'philippine-' + category + '.jsonl';

export function isNewer(version: string, current: string): boolean {
  return version.localeCompare(current, 'en', { numeric: true }) > 0;
}

export function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Invalid BantayDNS metadata');
  }
  return value as Record<string, unknown>;
}

export async function verifiedText(
  bytes: Uint8Array<ArrayBuffer>,
  digest: string,
): Promise<string> {
  const actual = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const hex = Array.from(actual, (byte) => byte.toString(16).padStart(2, '0')).join('');
  if (hex !== digest) throw new Error('BantayDNS checksum mismatch');
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function parseIndex(raw: unknown, version: string) {
  const index = object(raw);
  const updatedAt = index.updated_at;
  if (
    index.version !== version ||
    !VERSION.test(version) ||
    typeof updatedAt !== 'string' ||
    !RELEASE_DATE.test(updatedAt) ||
    !Number.isFinite(Date.parse(updatedAt))
  ) {
    throw new Error('Invalid BantayDNS version or date');
  }
  const datasets = object(index.datasets);
  const assets = CATEGORIES.map((category) => {
    const dataset = object(datasets['philippine-' + category]);
    const asset = object(object(dataset.formats).jsonl);
    const { bytes, count, sha256 } = asset;
    if (
      asset.name !== assetName(category) ||
      asset.scope !== 'explicit' ||
      typeof bytes !== 'number' ||
      !Number.isInteger(bytes) ||
      bytes < 1 ||
      bytes > MAX_ASSET_BYTES ||
      typeof count !== 'number' ||
      !Number.isInteger(count) ||
      count < 1 ||
      count > MAX_VERIFIED_COUNT ||
      count !== dataset.count ||
      typeof sha256 !== 'string' ||
      !SHA256.test(sha256)
    ) {
      throw new Error('Invalid BantayDNS asset metadata');
    }
    return { category, bytes, count, sha256 };
  });
  return { version, updatedAt, assets };
}

export function expandedAsset(raw: unknown) {
  const dataset = object(object(object(raw).datasets)['expanded-combined']);
  const format = object(object(dataset.formats).csv);
  const { bytes, count, sha256 } = format;
  if (
    format.name !== EXPANDED_ASSET ||
    format.scope !== 'explicit' ||
    typeof bytes !== 'number' ||
    !Number.isInteger(bytes) ||
    bytes < 1 ||
    bytes > MAX_EXPANDED_BYTES ||
    typeof count !== 'number' ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 2_000_000 ||
    count !== dataset.count ||
    typeof sha256 !== 'string' ||
    !SHA256.test(sha256)
  ) {
    throw new Error('Invalid expanded BantayDNS metadata');
  }
  return { bytes, count, sha256 };
}

const SOURCES: ReadonlyMap<string, Category | 'verified'> = new Map([
  ['bantaydns-philippine-verified', 'verified'],
  ['bantaydns-maintainer-adult', 'adult'],
  ['bantaydns-maintainer-gambling', 'gambling'],
  ['blocklist-project-adult', 'adult'],
  ['blocklist-project-gambling', 'gambling'],
  ['stevenblack-adult', 'adult'],
  ['stevenblack-gambling', 'gambling'],
]);

const EXEMPTIONS = [
  ...ESSENTIAL_DOMAINS.map(({ domain }) => domain),
  ...(SERVICES.youtube.except ?? []),
];

export function parseExpanded(
  text: string,
  available: number,
  verified: VerifiedEntries,
): ExpandedDomains {
  const header = 'domain,match_scope,source_ids\n';
  if (!text.startsWith(header)) throw new Error('Invalid BantayDNS CSV header');
  const verifiedAdult = new Set(verified.adult.map(({ domain }) => domain));
  const verifiedGambling = new Set(verified.gambling.map(({ domain }) => domain));
  const groups: Record<string, string[]> = {};
  const counts = { adult: 0, gambling: 0 };
  let enforced = 0;
  let rows = 0;
  let previous = '';
  // The release is canonically sorted with one record per hostname. Read one line at a time
  // to avoid constructing a second million-element array of intermediate strings.
  for (let start = header.length; start < text.length;) {
    const end = text.indexOf('\n', start);
    if (end === -1) throw new Error('Truncated BantayDNS CSV');
    const [host, scope, sourceIds, extra] = text.slice(start, end).split(',');
    start = end + 1;
    rows++;
    if (
      !host ||
      host <= previous ||
      !sourceIds ||
      extra !== undefined ||
      (scope !== 'exact-host' && scope !== 'domain-subtree')
    ) {
      throw new Error('Invalid or duplicate expanded BantayDNS record');
    }
    previous = host;
    let adult = false;
    let gambling = false;
    for (const source of sourceIds.split(';')) {
      const origin = SOURCES.get(source);
      if (!origin) throw new Error('Unsupported BantayDNS source');
      adult ||= origin === 'adult' || (origin === 'verified' && verifiedAdult.has(host));
      gambling ||= origin === 'gambling' || (origin === 'verified' && verifiedGambling.has(host));
    }
    const normalized = normalizeDomain(host);
    if (
      !normalized.ok ||
      normalized.domain !== host ||
      EXEMPTIONS.some((domain) => coveredBy(host, domain))
    ) {
      continue;
    }
    if (!adult && !gambling) throw new Error('Missing BantayDNS classification');
    const group =
      scope === 'domain-subtree'
        ? 'subtree'
        : String(host.split('.').length) + ':' + host.charAt(0);
    (groups[group] ??= []).push(host);
    if (adult) counts.adult++;
    if (gambling) counts.gambling++;
    enforced++;
  }
  if (available !== rows || !counts.adult || !counts.gambling) {
    throw new Error('Invalid expanded BantayDNS counts');
  }
  return { available, enforced, counts, groups };
}

function expandedRules(
  expanded: ExpandedDomains,
  start: number,
  batchSize: number,
  firefox: boolean,
) {
  const rules: Browser.declarativeNetRequest.Rule[] = [];
  const authority = '^https?://(?:[^/?#@]*@)?';
  const suffix = '\\.?(?::[0-9]+)?(?:[/?#]|$)';
  for (const [key, domains] of Object.entries(expanded.groups)) {
    const [depth, prefix = ''] = key.split(':');
    for (let offset = 0; offset < domains.length; offset += batchSize) {
      const batch = domains.slice(offset, offset + batchSize);
      const condition: Browser.declarativeNetRequest.RuleCondition = {
        resourceTypes: ['main_frame'],
      };
      if (firefox) {
        // Gecko's native regex engine supports these bounded literal alternatives.
        // This also matches names with a DNS root dot without a second domain array.
        const alternatives = batch
          .map((host) => host.slice(prefix.length).replaceAll('.', '\\.'))
          .join('|');
        const hostPrefix = key === 'subtree' ? '(?:[a-z0-9-]+\\.)*' : prefix;
        condition.regexFilter = authority + hostPrefix + '(?:' + alternatives + ')' + suffix;
        condition.isUrlFilterCaseSensitive = true;
      } else {
        condition.requestDomains = batch;
        if (key !== 'subtree') {
          // Requiring equal label counts excludes descendants. The initial character
          // lets the browser skip unrelated arrays before testing membership.
          condition.regexFilter =
            authority +
            prefix +
            '[a-z0-9-]*(?:\\.[a-z0-9-]+){' +
            String(Number(depth) - 1) +
            '}' +
            suffix;
        }
      }
      if (key === 'subtree') {
        condition.excludedRequestDomains = firefox
          ? [...EXEMPTIONS, ...EXEMPTIONS.map((host) => host + '.')]
          : EXEMPTIONS;
      }
      rules.push(
        {
          id: start + rules.length,
          priority: 3,
          action: { type: 'redirect', redirect: { extensionPath: '/blocked.html' } },
          condition,
        },
        { id: start + rules.length + 1, priority: 2, action: { type: 'block' }, condition },
      );
    }
  }
  return rules;
}

export function parseEntries(text: string, count: number): Entry[] {
  const rows = text.trimEnd().split(/\r?\n/);
  if (rows.length !== count) throw new Error('Invalid BantayDNS entry count');
  const entries = new Map<string, Entry>();
  for (const row of rows) {
    const { domain, match_scope: scopeValue, source_ids: sources } = object(JSON.parse(row));
    const scope = scopeValue === 'domain-subtree' ? 'subtree' : scopeValue;
    if (
      typeof domain !== 'string' ||
      (scope !== 'exact-host' && scope !== 'subtree') ||
      !Array.isArray(sources) ||
      sources.length !== 1 ||
      sources[0] !== SOURCE
    ) {
      throw new Error('Unsupported BantayDNS record');
    }
    const normalized = normalizeDomain(domain);
    if (!normalized.ok) throw new Error('Invalid BantayDNS hostname');
    const host = normalized.domain;
    const exemptions = SERVICES.youtube.except ?? [];
    if (essentialFor(host) || exemptions.some((exception) => coveredBy(host, exception))) continue;
    // Do not broaden a rule across a protected service, including sign-in subdomains.
    if (
      scope === 'subtree' &&
      (essentialsUnder(host).length || exemptions.some((exception) => coveredBy(exception, host)))
    ) {
      throw new Error('BantayDNS subtree overlaps a protection exemption');
    }
    if (entries.get(host)?.scope !== 'subtree') entries.set(host, { domain: host, scope });
  }
  if (!entries.size) throw new Error('Empty BantayDNS category after exemptions');
  return Array.from(entries.values());
}

export function protectionRules(
  dataset: Dataset,
  dynamic = false,
  slot: 0 | 1 = 0,
  firefox = false,
): Browser.declarativeNetRequest.Rule[] {
  const start = dynamic ? dynamicRuleStart(slot) : 1;
  let rules = expandedRules(dataset.expanded, start, BATCH_SIZE, firefox);
  if (rules.length > MAX_BATCH_RULES)
    rules = expandedRules(dataset.expanded, start, BATCH_SIZE * 2, firefox);
  if (rules.length > MAX_BATCH_RULES) throw new Error('BantayDNS exceeds the browser rule budget');
  return rules;
}
