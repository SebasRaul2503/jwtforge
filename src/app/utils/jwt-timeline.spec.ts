import { describe, expect, it } from 'vitest';

import { buildTimeline, formatRelative } from './jwt-timeline';

describe('formatRelative', () => {
  it('returns just now for tiny diffs', () => {
    expect(formatRelative(1000, 1000)).toBe('just now');
    expect(formatRelative(1003, 1000)).toBe('just now');
  });

  it('formats forward time with "in"', () => {
    expect(formatRelative(1060, 1000)).toBe('in 1 minute');
    expect(formatRelative(1000 + 3600 * 2, 1000)).toBe('in 2 hours');
  });

  it('formats backward time with "ago"', () => {
    expect(formatRelative(1000 - 3600 * 24 * 3, 1000)).toBe('3 days ago');
  });
});

describe('buildTimeline', () => {
  it('reports active phase when iat<=now<exp', () => {
    const t = buildTimeline({ iat: 1000, exp: 2000 }, 1500);
    expect(t.phase).toBe('active');
    expect(t.progress).toBeCloseTo(0.5, 2);
    expect(t.issuedAt?.epochSeconds).toBe(1000);
    expect(t.expiresAt?.epochSeconds).toBe(2000);
  });

  it('reports expired phase when now>=exp', () => {
    const t = buildTimeline({ iat: 1000, exp: 1500 }, 1600);
    expect(t.phase).toBe('expired');
    expect(t.progress).toBe(1);
  });

  it('reports pre-active phase when now<nbf', () => {
    const t = buildTimeline({ iat: 1000, nbf: 2000, exp: 3000 }, 1500);
    expect(t.phase).toBe('pre-active');
  });

  it('reports unknown phase when no temporal claims are present', () => {
    const t = buildTimeline({}, 1000);
    expect(t.phase).toBe('unknown');
    expect(t.progress).toBeNull();
  });

  it('ignores non-numeric timestamps', () => {
    const t = buildTimeline({ exp: 'soon' as unknown as number }, 100);
    expect(t.phase).toBe('unknown');
    expect(t.expiresAt).toBeNull();
  });

  it('clamps progress to [0,1]', () => {
    expect(buildTimeline({ iat: 1000, exp: 2000 }, 500).progress).toBe(0);
    expect(buildTimeline({ iat: 1000, exp: 2000 }, 9999).progress).toBe(1);
  });
});
