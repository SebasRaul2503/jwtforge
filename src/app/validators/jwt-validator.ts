import type { ValidationResult } from '@models/jwt';

import { parseJwt } from '@utils/jwt-parser';

import { analyzeSecurity } from './security-analyzer';

/**
 * High-level entry point: parse a token and, on success, attach the
 * security analysis warnings produced by the heuristics engine.
 */
export function validateJwt(raw: string): ValidationResult {
  const parsed = parseJwt(raw);
  if (!parsed.ok) {
    return { ok: false, error: parsed.error };
  }
  return {
    ok: true,
    token: parsed.token,
    warnings: analyzeSecurity(parsed.token),
  };
}
