import type { JwtHeader, JwtPayload, JwtSegments, JwtToken, ValidationError } from '@models/jwt';

import { base64UrlToHex, base64UrlToString } from './base64url';

/** Tokens above this size are flagged as suspicious. JWTs are rarely this large in practice. */
export const MAX_REASONABLE_JWT_BYTES = 16 * 1024;

export interface JwtParseSuccess {
  readonly ok: true;
  readonly token: JwtToken;
}

export interface JwtParseFailure {
  readonly ok: false;
  readonly error: ValidationError;
}

export type JwtParseResult = JwtParseSuccess | JwtParseFailure;

/**
 * Parse a JWT string. This intentionally avoids throwing — every failure
 * path returns a structured {@link ValidationError}.
 */
export function parseJwt(raw: string): JwtParseResult {
  const trimmed = typeof raw === 'string' ? raw.trim() : '';
  if (trimmed.length === 0) {
    return failure('empty-input', 'Paste a JWT to begin decoding.');
  }

  const byteSize = byteLengthOf(trimmed);
  if (byteSize > MAX_REASONABLE_JWT_BYTES) {
    return failure(
      'oversized-token',
      `Token is unusually large (${byteSize.toLocaleString()} bytes). Refusing to decode.`,
    );
  }

  const segmentList = trimmed.split('.');
  if (segmentList.length !== 3) {
    return failure(
      'invalid-segment-count',
      `Expected three dot-separated segments, found ${segmentList.length}.`,
    );
  }

  const [headerSegment, payloadSegment, signatureSegment] = segmentList;

  const headerJson = base64UrlToString(headerSegment);
  if (headerJson === null) {
    return failure('invalid-base64', 'JWT header segment is not valid base64url.');
  }
  const payloadJson = base64UrlToString(payloadSegment);
  if (payloadJson === null) {
    return failure('invalid-base64', 'JWT payload segment is not valid base64url.');
  }
  const signatureHex = base64UrlToHex(signatureSegment);
  if (signatureHex === null) {
    return failure('invalid-base64', 'JWT signature segment is not valid base64url.');
  }

  const header = safeParseJson(headerJson);
  if (header === SAFE_JSON_FAILURE) {
    return failure('invalid-json', 'JWT header is not valid JSON.');
  }
  const payload = safeParseJson(payloadJson);
  if (payload === SAFE_JSON_FAILURE) {
    return failure('invalid-json', 'JWT payload is not valid JSON.');
  }

  if (!isPlainObject(header)) {
    return failure('invalid-header-shape', 'JWT header must be a JSON object.');
  }
  if (typeof (header as JwtHeader).alg !== 'string') {
    return failure(
      'invalid-header-shape',
      'JWT header is missing the required "alg" string field.',
    );
  }
  if (!isPlainObject(payload)) {
    return failure('invalid-payload-shape', 'JWT payload must be a JSON object.');
  }

  const segments: JwtSegments = {
    headerSegment,
    payloadSegment,
    signatureSegment,
  };

  const token: JwtToken = {
    raw: trimmed,
    segments,
    header: header as JwtHeader,
    payload: payload as JwtPayload,
    signatureHex,
    byteSize,
  };

  return { ok: true, token };
}

const SAFE_JSON_FAILURE = Symbol('safe-json-failure');

function safeParseJson(value: string): unknown {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return SAFE_JSON_FAILURE;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function byteLengthOf(value: string): number {
  return new TextEncoder().encode(value).byteLength;
}

function failure(code: ValidationError['code'], message: string): JwtParseFailure {
  return { ok: false, error: { code, message } };
}
