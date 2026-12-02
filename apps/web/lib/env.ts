/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import { z } from 'zod';

export const publicEnv = {
  NEXT_PUBLIC_SITE_URL: z
    .url()
    .parse(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://getresolved.site'),
};
