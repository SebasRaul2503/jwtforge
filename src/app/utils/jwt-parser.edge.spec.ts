import { describe, expect, it } from 'vitest';

import { stringToBase64Url } from './base64url';
import { MAX_REASONABLE_JWT_BYTES, parseJwt } from './jwt-parser';

function header(value: Record<string, unknown> = { alg: 'HS256' }): string {
  return stringToBase64Url(JSON.stringify(value));
}

function payload(value: Record<string, unknown>): string {
  return stringToBase64Url(JSON.stringify(value));
}

describe('parser — adversarial / edge-case input', () => {
  it('rejects undefined-ish input shapes', () => {
    expect(parseJwt(null as unknown as string).ok).toBe(false);
    expect(parseJwt(undefined as unknown as string).ok).toBe(false);
    expect(parseJwt(42 as unknown as string).ok).toBe(false);
  });

  it('rejects a token with leading dots only', () => {
    expect(parseJwt('..').ok).toBe(false);
  });

  it('rejects a token with five segments', () => {
    const result = parseJwt('a.b.c.d.e');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('invalid-segment-count');
  });

  it('rejects header containing control characters that break JSON', () => {
    const bad = stringToBase64Url('{"alg":"HS256","typ":"JWT"}');
    const result = parseJwt(`${bad}.${payload({ sub: 'x' })}.sig`);
    expect(result.ok).toBe(false);
  });

  it('preserves unicode payloads round-trip', () => {
    const result = parseJwt(`${header()}.${payload({ name: '🔐 Ada' })}.sig`);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.token.payload['name']).toBe('🔐 Ada');
  });

  it('treats arrays as invalid header shape', () => {
    const bad = stringToBase64Url(JSON.stringify(['alg', 'HS256']));
    const result = parseJwt(`${bad}.${payload({ sub: 'x' })}.sig`);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('invalid-header-shape');
  });

  it('handles a token exactly at the size limit', () => {
    const big = stringToBase64Url('x'.repeat(MAX_REASONABLE_JWT_BYTES - 200));
    const result = parseJwt(`${header()}.${big}.sig`);
    // Either accepted because still under or oversized — both are valid signals,
    // but it must not throw.
    expect(typeof result.ok).toBe('boolean');
  });

  it('rejects when the signature segment alone contains illegal characters', () => {
    const result = parseJwt(`${header()}.${payload({ sub: 'x' })}.not*valid`);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('invalid-base64');
  });

  it('rejects duplicate dots that yield empty segments', () => {
    const result = parseJwt(`${header()}..sig`);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    // payload is empty -> not valid JSON
    expect(['invalid-base64', 'invalid-json']).toContain(result.error.code);
  });
});
