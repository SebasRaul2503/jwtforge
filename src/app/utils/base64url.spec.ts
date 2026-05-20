import { describe, expect, it } from 'vitest';

import { base64UrlToHex, base64UrlToString, isBase64Url, stringToBase64Url } from './base64url';

describe('base64url helpers', () => {
  it('encodes and decodes ASCII round-trip', () => {
    const encoded = stringToBase64Url('hello world');
    expect(encoded).toBe('aGVsbG8gd29ybGQ');
    expect(base64UrlToString(encoded)).toBe('hello world');
  });

  it('handles multibyte UTF-8 strings', () => {
    const original = '🔐 JWTForge — café';
    const encoded = stringToBase64Url(original);
    expect(base64UrlToString(encoded)).toBe(original);
  });

  it('returns null for invalid base64url input', () => {
    expect(base64UrlToString('not*valid')).toBeNull();
    expect(base64UrlToString('a b c')).toBeNull();
  });

  it('isBase64Url accepts empty and url-safe alphabets', () => {
    expect(isBase64Url('')).toBe(true);
    expect(isBase64Url('Aa0-_')).toBe(true);
    expect(isBase64Url('Aa/+')).toBe(false);
  });

  it('decodes to hex correctly', () => {
    expect(base64UrlToHex('')).toBe('');
    expect(base64UrlToHex('AAA')).toBe('0000');
    expect(base64UrlToHex('not*valid')).toBeNull();
  });
});
