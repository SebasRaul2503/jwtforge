/**
 * Lightweight base64url helpers.
 * Designed to be tolerant of malformed input — callers receive `null`
 * instead of an exception when bytes can't be decoded.
 */

const BASE64URL_PATTERN = /^[A-Za-z0-9_-]*$/;

export function isBase64Url(value: string): boolean {
  return BASE64URL_PATTERN.test(value);
}

/** Convert a base64url-encoded string to a UTF-8 string, or null if invalid. */
export function base64UrlToString(input: string): string | null {
  if (!isBase64Url(input)) {
    return null;
  }
  try {
    const padded = padBase64(input).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  } catch {
    return null;
  }
}

/** Convert a base64url-encoded string to a hex string, or null if invalid. */
export function base64UrlToHex(input: string): string | null {
  if (input.length === 0) {
    return '';
  }
  if (!isBase64Url(input)) {
    return null;
  }
  try {
    const padded = padBase64(input).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(padded);
    let hex = '';
    for (let i = 0; i < binary.length; i++) {
      hex += binary.charCodeAt(i).toString(16).padStart(2, '0');
    }
    return hex;
  } catch {
    return null;
  }
}

/** Encode a UTF-8 string as base64url. */
export function stringToBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function padBase64(value: string): string {
  const remainder = value.length % 4;
  if (remainder === 0) {
    return value;
  }
  return value + '='.repeat(4 - remainder);
}
