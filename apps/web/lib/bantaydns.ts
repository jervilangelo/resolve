/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import 'server-only';
import { z } from 'zod';
import { BANTAYDNS_REPOSITORY } from './site';

const tag = z.string().regex(/^dataset-\d{4}\.\d{2}\.\d{2}\.[1-9]\d*$/);
const index = z.object({
  version: tag,
  updated_at: z.iso.datetime({ offset: true }),
  datasets: z.object({ 'expanded-combined': z.object({ count: z.number().int().positive() }) }),
});

/** Read published metadata at static build time. The page still works if GitHub is unavailable. */
export async function latestBantayDNS() {
  try {
    const response = await fetch(BANTAYDNS_REPOSITORY + '/releases/latest/download/website.json', {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return null;
    const parsed = index.safeParse(await response.json());
    if (!parsed.success) return null;
    return {
      version: parsed.data.version,
      published: parsed.data.datasets['expanded-combined'].count,
      updatedAt: parsed.data.updated_at,
      url: BANTAYDNS_REPOSITORY + '/releases/tag/' + parsed.data.version,
    };
  } catch {
    return null;
  }
}
