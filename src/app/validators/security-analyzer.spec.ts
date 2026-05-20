import { describe, expect, it } from 'vitest';

import type { JwtToken } from '@models/jwt';

import { analyzeSecurity } from './security-analyzer';

function tokenWith(
  header: Record<string, unknown>,
  payload: Record<string, unknown>,
  raw = 'x.y.z',
): JwtToken {
  return {
    raw,
    segments: { headerSegment: 'h', payloadSegment: 'p', signatureSegment: 's' },
    header: { alg: 'HS256', ...header } as JwtToken['header'],
    payload: payload as JwtToken['payload'],
    signatureHex: 'aa',
    byteSize: raw.length,
  };
}

function ids(token: JwtToken): string[] {
  return analyzeSecurity(token).map((w) => w.id);
}

describe('analyzeSecurity', () => {
  it('flags alg=none as critical', () => {
    const warnings = analyzeSecurity(
      tokenWith({ alg: 'none' }, { exp: 9999999999, iss: 'a', aud: 'b' }),
    );
    const algNone = warnings.find((w) => w.id === 'alg-none');
    expect(algNone?.severity).toBe('critical');
  });

  it('does not flag weak algorithms as critical', () => {
    const warnings = analyzeSecurity(
      tokenWith({ alg: 'HS256' }, { exp: 9999999999, iss: 'a', aud: 'b' }),
    );
    const weak = warnings.find((w) => w.id === 'alg-weak');
    expect(weak?.severity).toBe('info');
  });

  it('flags unknown algorithms', () => {
    expect(ids(tokenWith({ alg: 'HOAX-512' }, { exp: 1, iss: 'a', aud: 'b' }))).toContain(
      'alg-unknown',
    );
  });

  it('flags missing exp claim as critical', () => {
    const warnings = analyzeSecurity(tokenWith({ alg: 'HS384' }, { iss: 'a', aud: 'b' }));
    expect(warnings.find((w) => w.id === 'missing-exp')?.severity).toBe('critical');
  });

  it('flags missing iss and aud claims as warnings', () => {
    const list = ids(tokenWith({ alg: 'HS384' }, { exp: 1 }));
    expect(list).toContain('missing-iss');
    expect(list).toContain('missing-aud');
  });

  it('does not flag iss/aud when present', () => {
    const list = ids(tokenWith({ alg: 'HS384' }, { exp: 1, iss: 'me', aud: ['svc'] }));
    expect(list).not.toContain('missing-iss');
    expect(list).not.toContain('missing-aud');
  });

  it('flags oversized tokens', () => {
    const big = { ...tokenWith({ alg: 'HS384' }, { exp: 1, iss: 'a', aud: 'b' }), byteSize: 5000 };
    expect(ids(big)).toContain('oversized-payload');
  });

  it('flags suspicious admin-style claims', () => {
    const list = ids(tokenWith({ alg: 'HS384' }, { exp: 1, iss: 'a', aud: 'b', admin: true }));
    expect(list).toContain('suspicious-claims');
  });

  it('flags negative or non-numeric timestamps', () => {
    expect(ids(tokenWith({ alg: 'HS384' }, { exp: -1, iss: 'a', aud: 'b' }))).toContain(
      'invalid-timestamps',
    );
    expect(
      ids(tokenWith({ alg: 'HS384' }, { exp: 'soon' as unknown as number, iss: 'a', aud: 'b' })),
    ).toContain('invalid-timestamps');
  });

  it('flags exp before iat', () => {
    expect(ids(tokenWith({ alg: 'HS384' }, { iat: 1000, exp: 500, iss: 'a', aud: 'b' }))).toContain(
      'invalid-timestamps',
    );
  });
});
