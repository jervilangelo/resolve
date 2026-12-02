/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import { z } from 'zod';
import {
  focusCustomDomainsSchema,
  focusMinutesSchema,
  focusSessionSchema,
  focusSettingsSchema,
} from './focus';
import { filterSettingsSchema } from './media/protocol';

/**
 * Typed runtime messages from extension pages to the background worker. Every message is
 * validated, and the worker answers only this extension's own pages (never content scripts,
 * which run alongside untrusted sites).
 */
export const requestSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('filter/get') }),
  z.strictObject({ type: z.literal('filter/set'), settings: filterSettingsSchema }),
  z.strictObject({ type: z.literal('focus/get') }),
  z.strictObject({
    type: z.literal('focus/start'),
    minutes: focusMinutesSchema,
    optional: focusSettingsSchema.shape.optional,
  }),
  z.strictObject({ type: z.literal('focus/end') }),
  z.strictObject({
    type: z.literal('focus/configure'),
    customDomains: focusCustomDomainsSchema.optional(),
    minutes: focusMinutesSchema,
    optional: focusSettingsSchema.shape.optional,
  }),
]);
export type Request = z.infer<typeof requestSchema>;

/** The on-device media filter as the options page and popup show it. */
export const filterStateSchema = z.strictObject({
  settings: filterSettingsSchema,
  status: z.enum(['off', 'on', 'needsAccess', 'unsupported']),
});
export type FilterStateMessage = z.infer<typeof filterStateSchema>;

/** Focus Mode as the popup and options page show it: the settings and what is enforced. */
export const focusStateSchema = z.strictObject({
  settings: focusSettingsSchema,
  session: focusSessionSchema.nullable(),
  enforcement: z.enum(['on', 'off', 'error']),
  focusPage: z.boolean(),
  supported: z.boolean(),
});

export interface ResponseMap {
  'filter/get': FilterStateMessage;
  'filter/set': FilterStateMessage;
  'focus/get': z.infer<typeof focusStateSchema>;
  'focus/start': z.infer<typeof focusStateSchema>;
  'focus/end': z.infer<typeof focusStateSchema>;
  'focus/configure': z.infer<typeof focusStateSchema>;
}

export const responseSchemas = {
  'filter/get': filterStateSchema,
  'filter/set': filterStateSchema,
  'focus/get': focusStateSchema,
  'focus/start': focusStateSchema,
  'focus/end': focusStateSchema,
  'focus/configure': focusStateSchema,
} as const;

export function parseRequest(message: unknown): Request | null {
  const result = requestSchema.safeParse(message);
  return result.success ? result.data : null;
}

/**
 * Only pages packaged in this extension (popup, options) may call the worker. `extensionBase` is
 * runtime.getURL('/'), e.g. chrome-extension://<id>/. A prefix match is used because URL origins of
 * non-web schemes are opaque ("null") in some runtimes.
 */
export function isExtensionPage(senderUrl: string | undefined, extensionBase: string): boolean {
  if (!senderUrl || !extensionBase.endsWith('/')) return false;
  return senderUrl.startsWith(extensionBase);
}
