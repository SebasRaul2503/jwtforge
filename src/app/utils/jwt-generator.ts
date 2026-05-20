import { SignJWT } from 'jose';

import type { JwtClaimValue } from '@models/jwt';

import { stringToBase64Url } from './base64url';

export type GeneratorAlgorithm = 'none' | 'HS256' | 'HS384' | 'HS512';

export interface GeneratorOptions {
  /** Body claims merged with the calculated iat/exp claims. */
  readonly payload: Record<string, JwtClaimValue>;
  /** Algorithm used to sign the produced token. */
  readonly algorithm: GeneratorAlgorithm;
  /** Lifetime in seconds. Set 0 to skip the `exp` claim. */
  readonly lifetimeSeconds: number;
  /** Optional issuer claim. */
  readonly issuer?: string;
  /** Optional audience claim. */
  readonly audience?: string;
  /**
   * Secret used for HMAC signing. Required for HS* algorithms;
   * ignored when algorithm is "none".
   */
  readonly secret?: string;
  /** Override "now" for deterministic tests. */
  readonly nowSeconds?: number;
}

export interface GeneratorResult {
  readonly token: string;
  readonly algorithm: GeneratorAlgorithm;
  readonly signed: boolean;
  readonly secret: string | null;
}

const HMAC_ALGORITHMS = new Set<GeneratorAlgorithm>(['HS256', 'HS384', 'HS512']);

export async function generateJwt(options: GeneratorOptions): Promise<GeneratorResult> {
  const now = options.nowSeconds ?? Math.floor(Date.now() / 1000);
  const payload: Record<string, JwtClaimValue> = {
    ...options.payload,
    iat: now,
  };
  if (options.lifetimeSeconds > 0) {
    payload['exp'] = now + options.lifetimeSeconds;
  }
  if (options.issuer && options.issuer.length > 0) {
    payload['iss'] = options.issuer;
  }
  if (options.audience && options.audience.length > 0) {
    payload['aud'] = options.audience;
  }

  if (options.algorithm === 'none') {
    const headerPart = stringToBase64Url(JSON.stringify({ alg: 'none', typ: 'JWT' }));
    const payloadPart = stringToBase64Url(JSON.stringify(payload));
    return {
      token: `${headerPart}.${payloadPart}.`,
      algorithm: 'none',
      signed: false,
      secret: null,
    };
  }

  if (!HMAC_ALGORITHMS.has(options.algorithm)) {
    throw new Error(`Algorithm ${options.algorithm} is not supported by the generator.`);
  }

  const secret = options.secret && options.secret.length > 0 ? options.secret : generateSecret(32);
  const key = new TextEncoder().encode(secret);
  const signer = new SignJWT(payload as Record<string, unknown>).setProtectedHeader({
    alg: options.algorithm,
    typ: 'JWT',
  });
  const token = await signer.sign(key);
  return {
    token,
    algorithm: options.algorithm,
    signed: true,
    secret,
  };
}

/**
 * Generate a cryptographically random secret encoded as base64url.
 * Falls back to Math.random in environments without crypto (used as
 * a safe default — never to be used for real signing).
 */
export function generateSecret(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  const cryptoObj =
    typeof globalThis.crypto !== 'undefined' && 'getRandomValues' in globalThis.crypto
      ? globalThis.crypto
      : null;
  if (cryptoObj) {
    cryptoObj.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
