/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import { normalizeDomain } from '@resolve/domain-policy';

// Add bare hostnames here. Each entry covers the domain and its subdomains.
export const DEFAULT_PROTECTION_BLOCKLIST: readonly string[] = [
  // Developer-maintained. Focus distractions belong in the list below.
];

export const FOCUS_MODE_BLOCKLIST: readonly string[] = [
  'facebook.com',
  'fb.com',
  'fb.watch',
  'messenger.com',
  'instagram.com',
  'instagr.am',
  'x.com',
  'twitter.com',
  'tiktok.com',
  'reddit.com',
  'redd.it',
];

// Existing per-user choices remain optional and are stored separately from Default Protection.
export const OPTIONAL_SERVICES = ['youtube', 'netflix', 'twitch'] as const;
export type OptionalService = (typeof OPTIONAL_SERVICES)[number];

export const SERVICES: Record<
  OptionalService,
  { name: string; domains: string[]; except?: string[] }
> = {
  youtube: {
    name: 'YouTube',
    domains: ['youtube.com', 'youtu.be'],
    // Google sign-in can pass through this subdomain.
    except: ['accounts.youtube.com'],
  },
  netflix: { name: 'Netflix', domains: ['netflix.com'] },
  twitch: { name: 'Twitch', domains: ['twitch.tv'] },
};

export function normalizedDomains(entries: readonly string[]): string[] {
  return [
    ...new Set(
      entries.map((entry) => {
        const result = normalizeDomain(entry);
        if (!result.ok) throw new Error(`Invalid blocklist domain: ${entry}`);
        return result.domain;
      }),
    ),
  ].sort();
}

// Static rules are active before the worker wakes. The redirect takes priority over Focus.
export function defaultProtectionRules(entries: readonly string[]) {
  const requestDomains = normalizedDomains(entries);
  if (requestDomains.length === 0) return [];
  const condition = { requestDomains, resourceTypes: ['main_frame'] };
  return [
    {
      id: 1,
      priority: 3,
      action: { type: 'redirect', redirect: { extensionPath: '/blocked.html' } },
      condition,
    },
    // A browser that withholds site access can still apply the block action.
    { id: 2, priority: 2, action: { type: 'block' }, condition },
  ];
}
