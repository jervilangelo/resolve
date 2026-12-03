/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import { browser } from 'wxt/browser';
import { BrandHeader } from '@/components/brand-header';
import { FocusPanel } from '@/components/focus-panel';
import { MediaFilterPanel } from '@/components/media-filter-panel';
import { ProtectionPanel } from '@/components/protection-panel';
import { mount } from '@/lib/mount';

function Popup() {
  return (
    <div className="w-80">
      <BrandHeader />
      <main className="space-y-4 p-4">
        <ProtectionPanel />
        <div className="rounded-xl border p-3">
          <FocusPanel />
        </div>
        <section aria-label="AI Blur" className="space-y-2 rounded-xl border p-3">
          <h2 className="text-sm font-semibold">AI Blur</h2>
          <MediaFilterPanel compact />
        </section>
        <button
          type="button"
          className="bg-primary text-primary-foreground hover:bg-primary-pressed w-full rounded-full px-3 py-2 text-sm font-medium transition-[background-color,transform] active:scale-[0.98]"
          onClick={() => void browser.runtime.openOptionsPage()}
        >
          Settings
        </button>
      </main>
    </div>
  );
}

mount(<Popup />);
