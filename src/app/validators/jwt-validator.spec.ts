import { describe, expect, it } from 'vitest';

import { stringToBase64Url } from '@utils/base64url';

import { validateJwt } from './jwt-validator';

function tokenString(
  header: Record<string, unknown>,
  payload: Record<string, unknown>,
  signature = 'aa',
): string {
  return `${stringToBase64Url(JSON.stringify(header))}.${stringToBase64Url(
    JSON.stringify(payload),
  )}.${signature}`;
}

describe('validateJwt', () => {
  it('combines parsing and security analysis', () => {
    const result = validateJwt(
      tokenString({ alg: 'HS256' }, { iat: 1, exp: 2, iss: 'me', aud: 'svc' }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it('propagates parse errors without analysis', () => {
    const result = validateJwt('garbage');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('invalid-segment-count');
  });
});
