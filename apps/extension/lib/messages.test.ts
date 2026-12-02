/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import { describe, expect, it } from 'vitest';
import { parseRequest } from './messages';

describe('runtime messages', () => {
  it('accepts local requests and rejects retired cloud messages and extra fields', () => {
    expect(parseRequest({ type: 'focus/get' })).toEqual({ type: 'focus/get' });
    expect(parseRequest({ type: 'focus/get', extra: true })).toBeNull();
    expect(parseRequest({ type: 'account/get' })).toBeNull();
    expect(parseRequest({ type: 'dashboard/status' })).toBeNull();
  });
});
