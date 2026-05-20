/**
 * Strongly-typed JWT domain models.
 * Designed to be permissive about the inner shape of header / payload
 * (real-world JWTs contain arbitrary custom claims) while still preserving
 * the well-known fields described in RFC 7519.
 */

export type JwtClaimValue =
  | string
  | number
  | boolean
  | null
  | JwtClaimValue[]
  | { [key: string]: JwtClaimValue };

export type JwtRecord = Record<string, JwtClaimValue>;

/**
 * Recognized JWS algorithms (RFC 7518, plus the special "none" value).
 * Anything else is preserved as a raw string in {@link JwtHeader.alg}.
 */
export type JwtKnownAlgorithm =
  | 'none'
  | 'HS256'
  | 'HS384'
  | 'HS512'
  | 'RS256'
  | 'RS384'
  | 'RS512'
  | 'ES256'
  | 'ES256K'
  | 'ES384'
  | 'ES512'
  | 'PS256'
  | 'PS384'
  | 'PS512'
  | 'EdDSA';

export interface JwtHeader {
  alg: string;
  typ?: string;
  kid?: string;
  cty?: string;
  [key: string]: JwtClaimValue | undefined;
}

export interface JwtPayload {
  iss?: string;
  sub?: string;
  aud?: string | string[];
  exp?: number;
  nbf?: number;
  iat?: number;
  jti?: string;
  [key: string]: JwtClaimValue | undefined;
}

export interface JwtSegments {
  readonly headerSegment: string;
  readonly payloadSegment: string;
  readonly signatureSegment: string;
}

export interface JwtToken {
  readonly raw: string;
  readonly segments: JwtSegments;
  readonly header: JwtHeader;
  readonly payload: JwtPayload;
  /** Decoded signature bytes encoded as hex; empty for "alg":"none". */
  readonly signatureHex: string;
  /** Approximate size in bytes of the raw token. */
  readonly byteSize: number;
}

export type SecurityWarningSeverity = 'info' | 'warning' | 'critical';

export interface SecurityWarning {
  readonly id: string;
  readonly severity: SecurityWarningSeverity;
  readonly title: string;
  readonly description: string;
  readonly recommendation?: string;
}

export type ValidationErrorCode =
  | 'empty-input'
  | 'invalid-segment-count'
  | 'invalid-base64'
  | 'invalid-json'
  | 'invalid-header-shape'
  | 'invalid-payload-shape'
  | 'oversized-token';

export interface ValidationError {
  readonly code: ValidationErrorCode;
  readonly message: string;
}

export type ValidationResult =
  | { readonly ok: true; readonly token: JwtToken; readonly warnings: SecurityWarning[] }
  | { readonly ok: false; readonly error: ValidationError };

export type TimelinePhase = 'pre-active' | 'active' | 'expired' | 'unknown';

export interface TimelineMoment {
  readonly label: string;
  readonly epochSeconds: number;
  readonly iso: string;
  readonly relative: string;
}

export interface TimelineData {
  readonly issuedAt: TimelineMoment | null;
  readonly notBefore: TimelineMoment | null;
  readonly expiresAt: TimelineMoment | null;
  readonly now: TimelineMoment;
  readonly phase: TimelinePhase;
  /** Linear progress through the token's lifetime, 0..1. Null when unknown. */
  readonly progress: number | null;
}
