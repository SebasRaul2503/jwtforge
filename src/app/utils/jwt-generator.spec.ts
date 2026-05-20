// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { parseJwt } from './jwt-parser';
import { generateJwt, generateSecret } from './jwt-generator';

describe('generateJwt', () => {
  it('produces a parseable unsigned token with alg=none', async () => {
    const result = await generateJwt({
      payload: { sub: 'me' },
      algorithm: 'none',
      lifetimeSeconds: 60,
      nowSeconds: 1000,
    });
    expect(result.signed).toBe(false);
    expect(result.secret).toBeNull();
    const parsed = parseJwt(result.token);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.token.header.alg).toBe('none');
    expect(parsed.token.payload.sub).toBe('me');
    expect(parsed.token.payload.iat).toBe(1000);
    expect(parsed.token.payload.exp).toBe(1060);
  });

  it('produces a parseable HMAC-signed token', async () => {
    const result = await generateJwt({
      payload: { sub: 'me' },
      algorithm: 'HS256',
      lifetimeSeconds: 60,
      secret: 'a-test-secret-with-enough-entropy-1234',
      nowSeconds: 1000,
      issuer: 'jwtforge',
      audience: 'test',
    });
    expect(result.signed).toBe(true);
    expect(result.secret).toBe('a-test-secret-with-enough-entropy-1234');
    const parsed = parseJwt(result.token);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.token.header.alg).toBe('HS256');
    expect(parsed.token.payload.iss).toBe('jwtforge');
    expect(parsed.token.payload.aud).toBe('test');
    expect(parsed.token.signatureHex.length).toBeGreaterThan(0);
  });

  it('skips exp when lifetimeSeconds is zero', async () => {
    const result = await generateJwt({
      payload: { sub: 'me' },
      algorithm: 'none',
      lifetimeSeconds: 0,
      nowSeconds: 1000,
    });
    const parsed = parseJwt(result.token);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.token.payload.exp).toBeUndefined();
  });

  it('auto-generates a secret when none is provided for HMAC', async () => {
    const result = await generateJwt({
      payload: { sub: 'me' },
      algorithm: 'HS384',
      lifetimeSeconds: 60,
    });
    expect(result.secret).not.toBeNull();
    expect(result.secret?.length ?? 0).toBeGreaterThan(20);
  });

  it('rejects unsupported algorithms', async () => {
    await expect(
      generateJwt({
        payload: { sub: 'me' },
        algorithm: 'RS256' as unknown as 'HS256',
        lifetimeSeconds: 60,
      }),
    ).rejects.toThrow();
  });
});

describe('generateSecret', () => {
  it('returns a non-empty base64url string', () => {
    const secret = generateSecret(16);
    expect(secret.length).toBeGreaterThan(0);
    expect(/^[A-Za-z0-9_-]+$/.test(secret)).toBe(true);
  });

  it('returns different values across calls', () => {
    expect(generateSecret(16)).not.toBe(generateSecret(16));
  });
});
