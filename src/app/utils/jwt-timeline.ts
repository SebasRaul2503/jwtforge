import type { JwtPayload, TimelineData, TimelineMoment, TimelinePhase } from '@models/jwt';

/** Format an absolute timestamp using the user's locale, in 24-hour form. */
function formatAbsolute(date: Date): string {
  return date.toISOString();
}

/**
 * Produce a compact human-readable relative-time string.
 * Negative diffs become "X ago"; positive become "in X". Zero is "just now".
 */
export function formatRelative(epochSeconds: number, nowSeconds: number): string {
  const diff = epochSeconds - nowSeconds;
  const abs = Math.abs(diff);
  if (abs < 5) {
    return 'just now';
  }
  const units: readonly (readonly [number, string])[] = [
    [60, 'second'],
    [60, 'minute'],
    [24, 'hour'],
    [7, 'day'],
    [4.345, 'week'],
    [12, 'month'],
    [Number.POSITIVE_INFINITY, 'year'],
  ];

  let value = abs;
  let label = 'second';
  for (let i = 0; i < units.length; i++) {
    const [step, name] = units[i];
    if (value < step || i === units.length - 1) {
      label = name;
      break;
    }
    value /= step;
  }
  const rounded = value >= 10 ? Math.round(value) : Math.round(value * 10) / 10;
  const suffix = rounded === 1 ? '' : 's';
  return diff >= 0 ? `in ${rounded} ${label}${suffix}` : `${rounded} ${label}${suffix} ago`;
}

function momentFrom(epochSeconds: number, label: string, nowSeconds: number): TimelineMoment {
  const date = new Date(epochSeconds * 1000);
  return {
    label,
    epochSeconds,
    iso: formatAbsolute(date),
    relative: formatRelative(epochSeconds, nowSeconds),
  };
}

function isUsableTimestamp(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

/**
 * Build the timeline data structure for a JWT payload.
 *
 * @param payload The decoded JWT payload.
 * @param nowSeconds Current time in epoch seconds. Defaults to {@link Date.now}.
 *   Pass an explicit value in tests to make results deterministic.
 */
export function buildTimeline(
  payload: JwtPayload,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): TimelineData {
  const iat = isUsableTimestamp(payload.iat) ? payload.iat : null;
  const nbf = isUsableTimestamp(payload.nbf) ? payload.nbf : null;
  const exp = isUsableTimestamp(payload.exp) ? payload.exp : null;

  const issuedAt = iat !== null ? momentFrom(iat, 'Issued at', nowSeconds) : null;
  const notBefore = nbf !== null ? momentFrom(nbf, 'Not before', nowSeconds) : null;
  const expiresAt = exp !== null ? momentFrom(exp, 'Expires at', nowSeconds) : null;
  const now = momentFrom(nowSeconds, 'Now', nowSeconds);

  const activationPoint = nbf ?? iat;

  let phase: TimelinePhase = 'unknown';
  if (exp !== null && nowSeconds >= exp) {
    phase = 'expired';
  } else if (activationPoint !== null && nowSeconds < activationPoint) {
    phase = 'pre-active';
  } else if (activationPoint !== null || exp !== null) {
    phase = 'active';
  }

  let progress: number | null = null;
  if (activationPoint !== null && exp !== null && exp > activationPoint) {
    progress = Math.min(1, Math.max(0, (nowSeconds - activationPoint) / (exp - activationPoint)));
  }

  return {
    issuedAt,
    notBefore,
    expiresAt,
    now,
    phase,
    progress,
  };
}
