import { describe, expect, it } from 'vitest';

import { stringToBase64Url } from './base64url';
import { MAX_REASONABLE_JWT_BYTES, parseJwt } from './jwt-parser';

function buildJwt(header: unknown, payload: unknown, signature = 'sig'): string {
  const enc = (value: unknown): string => stringToBase64Url(JSON.stringify(value));
  return `${enc(header)}.${enc(payload)}.${signature}`;
}

describe('parseJwt', () => {
  it('parses a well-formed token', () => {
    const token = buildJwt(
      { alg: 'HS256', typ: 'JWT' },
      { sub: 'sebastian', iat: 1700000000, exp: 1800000000 },
    );
    const result = parseJwt(token);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.token.header.alg).toBe('HS256');
    expect(result.token.payload.sub).toBe('sebastian');
    expect(result.token.signatureHex.length).toBeGreaterThan(0);
  });

  it('rejects empty and whitespace input', () => {
    expect(parseJwt('').ok).toBe(false);
    expect(parseJwt('   \n  ').ok).toBe(false);
  });

  it('rejects tokens that do not contain three segments', () => {
    const result = parseJwt('aaa.bbb');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('invalid-segment-count');
  });

  it('rejects bad base64 in header', () => {
    const payload = stringToBase64Url(JSON.stringify({}));
    const result = parseJwt(`***.${payload}.sig`);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('invalid-base64');
  });

  it('rejects header that is not valid JSON', () => {
    const header = stringToBase64Url('not-json');
    const payload = stringToBase64Url(JSON.stringify({}));
    const result = parseJwt(`${header}.${payload}.sig`);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('invalid-json');
  });

  it('rejects header that is JSON but not an object', () => {
    const header = stringToBase64Url(JSON.stringify(['not', 'object']));
    const payload = stringToBase64Url(JSON.stringify({}));
    const result = parseJwt(`${header}.${payload}.sig`);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('invalid-header-shape');
  });

  it('rejects header that is missing alg', () => {
    const result = parseJwt(buildJwt({ typ: 'JWT' }, { sub: 'x' }));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('invalid-header-shape');
  });

  it('rejects payload that is not an object', () => {
    const result = parseJwt(buildJwt({ alg: 'HS256' }, 42));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('invalid-payload-shape');
  });

  it('trims whitespace around the raw token', () => {
    const token = buildJwt({ alg: 'HS256' }, { ok: true });
    const result = parseJwt(`   \n${token}\t  `);
    expect(result.ok).toBe(true);
  });

  it('rejects oversized tokens', () => {
    const bigPayload = stringToBase64Url('x'.repeat(MAX_REASONABLE_JWT_BYTES + 100));
    const header = stringToBase64Url(JSON.stringify({ alg: 'HS256' }));
    const result = parseJwt(`${header}.${bigPayload}.sig`);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('oversized-token');
  });

  it('handles empty signature gracefully (alg=none style)', () => {
    const token = `${stringToBase64Url(JSON.stringify({ alg: 'none' }))}.${stringToBase64Url(
      JSON.stringify({ sub: 'x' }),
    )}.`;
    const result = parseJwt(token);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.token.signatureHex).toBe('');
  });
});
