/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';
import { ALL_FOCUS_PATTERNS } from './lib/focus';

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
  manifest: ({ browser, mode }) => ({
    name: 'Resolve',
    author: 'Jervil Angelo De Leon',
    // Shown on the browser's extensions page (Chrome allows up to 132 characters).
    description:
      'Take every thought captive. On-device AI Blur and a Focus Mode timer with website blocking.',
    permissions: [
      'declarativeNetRequest',
      'alarms',
      ...(browser === 'firefox' ? [] : ['scripting', 'offscreen']),
    ],
    ...(browser !== 'firefox' && {
      optional_host_permissions: ['<all_urls>'],
      // Requested only when the user turns on alerts for blocked visits (Trigger A).
      // Focus Mode redirects blocked sites to its own page (with site access, see lib/focus.ts).
      // Visible to these sites only (a redirect needs it); use_dynamic_url would break redirects.
      web_accessible_resources: [{ resources: ['focus.html'], matches: ALL_FOCUS_PATTERNS }],
    }),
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
