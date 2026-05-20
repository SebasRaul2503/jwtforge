import type { JwtToken, SecurityWarning } from '@models/jwt';

/** Algorithms considered weak or legacy when used for new tokens. */
const WEAK_ALGORITHMS = new Set(['HS256', 'RS256']);

/** Recognized JWS algorithms — anything outside is flagged. */
const KNOWN_ALGORITHMS = new Set([
  'none',
  'HS256',
  'HS384',
  'HS512',
  'RS256',
  'RS384',
  'RS512',
  'ES256',
  'ES256K',
  'ES384',
  'ES512',
  'PS256',
  'PS384',
  'PS512',
  'EdDSA',
]);

const PAYLOAD_SIZE_WARN_BYTES = 4 * 1024;

const SUSPICIOUS_CLAIM_NAMES = ['admin', 'root', 'is_admin', 'isAdmin', 'superuser'];

export function analyzeSecurity(token: JwtToken): SecurityWarning[] {
  return [
    checkAlgorithmNone(token),
    checkUnknownAlgorithm(token),
    checkWeakAlgorithm(token),
    checkMissingExpiration(token),
    checkMissingIssuer(token),
    checkMissingAudience(token),
    checkPayloadSize(token),
    checkSuspiciousClaims(token),
    checkInvalidTimestamps(token),
  ].filter((warning): warning is SecurityWarning => warning !== null);
}

function checkAlgorithmNone(token: JwtToken): SecurityWarning | null {
  const alg = token.header.alg;
  if (typeof alg === 'string' && alg.toLowerCase() === 'none') {
    return {
      id: 'alg-none',
      severity: 'critical',
      title: 'Algorithm "none" is not cryptographically protected',
      description:
        'Tokens issued with "alg":"none" carry no signature. Any party can forge a token with the same claims.',
      recommendation:
        'Reject "none" tokens server-side. Validate that the algorithm matches the one your key was issued for.',
    };
  }
  return null;
}

function checkUnknownAlgorithm(token: JwtToken): SecurityWarning | null {
  const alg = token.header.alg;
  if (typeof alg !== 'string' || alg.toLowerCase() === 'none') {
    return null;
  }
  if (KNOWN_ALGORITHMS.has(alg)) {
    return null;
  }
  return {
    id: 'alg-unknown',
    severity: 'warning',
    title: `Unrecognized algorithm "${alg}"`,
    description:
      'This algorithm is not part of the standard JWS algorithm registry (RFC 7518). It may be a custom or deprecated identifier.',
    recommendation:
      'Confirm the issuer intentionally uses this algorithm and that your verifier accepts it.',
  };
}

function checkWeakAlgorithm(token: JwtToken): SecurityWarning | null {
  const alg = token.header.alg;
  if (typeof alg === 'string' && WEAK_ALGORITHMS.has(alg)) {
    return {
      id: 'alg-weak',
      severity: 'info',
      title: `${alg} is the minimum recommended strength`,
      description:
        'Some hardening guides recommend SHA-384 or SHA-512 variants over SHA-256 for new deployments.',
      recommendation: `Consider upgrading to ${alg.startsWith('HS') ? 'HS384/HS512' : 'RS384/RS512 or ES256/ES384'} if your infrastructure allows.`,
    };
  }
  return null;
}

function checkMissingExpiration(token: JwtToken): SecurityWarning | null {
  if (typeof token.payload.exp === 'number') {
    return null;
  }
  return {
    id: 'missing-exp',
    severity: 'critical',
    title: 'Missing "exp" claim',
    description:
      'Without an expiration, this token is valid indefinitely. Compromised tokens can never be invalidated by time.',
    recommendation: 'Always set a short-lived "exp" claim and rotate tokens regularly.',
  };
}

function checkMissingIssuer(token: JwtToken): SecurityWarning | null {
  if (typeof token.payload.iss === 'string' && token.payload.iss.length > 0) {
    return null;
  }
  return {
    id: 'missing-iss',
    severity: 'warning',
    title: 'Missing "iss" (issuer) claim',
    description:
      'Without an issuer, verifiers cannot bind the token to a trusted party. This makes the token easier to misuse across services.',
    recommendation:
      'Set "iss" to a stable URL identifying the token issuer and validate it on read.',
  };
}

function checkMissingAudience(token: JwtToken): SecurityWarning | null {
  const aud = token.payload.aud;
  if ((typeof aud === 'string' && aud.length > 0) || (Array.isArray(aud) && aud.length > 0)) {
    return null;
  }
  return {
    id: 'missing-aud',
    severity: 'warning',
    title: 'Missing "aud" (audience) claim',
    description:
      'The audience identifies the recipient(s) for which the token is intended. Without it, tokens may be replayed across services.',
    recommendation: 'Set "aud" and reject tokens whose audience does not match your service.',
  };
}

function checkPayloadSize(token: JwtToken): SecurityWarning | null {
  if (token.byteSize < PAYLOAD_SIZE_WARN_BYTES) {
    return null;
  }
  return {
    id: 'oversized-payload',
    severity: 'warning',
    title: 'Token is unusually large',
    description: `Encoded token is ${token.byteSize.toLocaleString()} bytes. Large tokens bloat every request header and can hit infrastructure limits.`,
    recommendation: 'Move large state out of the JWT and reference it by ID instead.',
  };
}

function checkSuspiciousClaims(token: JwtToken): SecurityWarning | null {
  const found = SUSPICIOUS_CLAIM_NAMES.filter((claim) =>
    Object.prototype.hasOwnProperty.call(token.payload, claim),
  );
  if (found.length === 0) {
    return null;
  }
  return {
    id: 'suspicious-claims',
    severity: 'info',
    title: 'Privileged-looking claims detected',
    description: `Found ${found.map((c) => `"${c}"`).join(', ')} in the payload. Confirm these are signed by a trusted issuer.`,
    recommendation:
      'Never trust authorization claims from a token until its signature and issuer are verified.',
  };
}

function checkInvalidTimestamps(token: JwtToken): SecurityWarning | null {
  const issues: string[] = [];
  const { iat, nbf, exp } = token.payload;

  if (isInvalidTimestamp(iat)) {
    issues.push('"iat"');
  }
  if (isInvalidTimestamp(nbf)) {
    issues.push('"nbf"');
  }
  if (isInvalidTimestamp(exp)) {
    issues.push('"exp"');
  }
  if (
    typeof iat === 'number' &&
    typeof exp === 'number' &&
    Number.isFinite(iat) &&
    Number.isFinite(exp) &&
    exp < iat
  ) {
    issues.push('"exp" is before "iat"');
  }

  if (issues.length === 0) {
    return null;
  }

  return {
    id: 'invalid-timestamps',
    severity: 'warning',
    title: 'Timestamp claims look inconsistent',
    description: `Issue with ${issues.join(', ')}. JWT timestamps are seconds since the Unix epoch.`,
    recommendation: 'Re-issue the token with monotonically increasing iat ≤ nbf < exp values.',
  };
}

function isInvalidTimestamp(value: unknown): boolean {
  if (value === undefined) {
    return false;
  }
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return true;
  }
  return false;
}
