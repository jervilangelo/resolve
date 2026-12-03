/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import { useEffect, useState } from 'react';
import { browser } from 'wxt/browser';
import { bundledProtection, protectionStatus } from '@/lib/bantaydns-updates';
import type { ProtectionVersion } from '@/lib/bantaydns-updates';
import { privateStore } from '@/lib/private-store';

export function ProtectionPanel() {
  const [state, setState] = useState<ProtectionVersion | 'checking' | 'unknown'>('checking');
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const bundled = await bundledProtection();
      return protectionStatus(browser.declarativeNetRequest, privateStore, bundled);
    };
    void load().then(
      (status) => {
        if (!cancelled) setState(status ?? 'unknown');
      },
      () => {
        if (!cancelled) setState('unknown');
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-label="Website Protection" className="space-y-2 rounded-xl border p-3">
      <h2 className="text-sm font-semibold">Website Protection</h2>
      <p className="text-muted-foreground text-xs">Powered by BantayDNS</p>
      {typeof state === 'object' ? (
        <dl className="text-muted-foreground grid grid-cols-[1fr_auto] gap-x-2 gap-y-1 text-xs">
          <dt>Adult websites</dt>
          <dd>Protected</dd>
          <dt>Gambling websites</dt>
          <dd>Protected</dd>
          <dt>Enforced hostnames</dt>
          <dd>{state.coverage.enforced.toLocaleString()}</dd>
          <dt>Coverage</dt>
          <dd>
            {state.coverage.enforced === state.coverage.available
              ? 'Expanded'
              : `Partial · ${state.coverage.available.toLocaleString()} available`}
          </dd>
          <dt>Dataset version</dt>
          <dd>{state.version}</dd>
          <dt>Last updated</dt>
          <dd>{new Date(state.updatedAt).toLocaleDateString()}</dd>
        </dl>
      ) : (
        <p role="status" className="text-muted-foreground text-xs">
          {state === 'checking' ? 'Checking protection…' : 'Protection status unavailable'}
        </p>
      )}
    </section>
  );
}
