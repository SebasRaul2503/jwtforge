// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { JWT_PRESETS } from './jwt-presets';
import { generateJwt } from './jwt-generator';
import { parseJwt } from './jwt-parser';
import { analyzeSecurity } from '@validators/security-analyzer';

describe('generator → parser roundtrip', () => {
  it('produces tokens decodable by the parser for every preset/algorithm', async () => {
    const algorithms = ['HS256', 'HS384', 'HS512', 'none'] as const;
    for (const preset of JWT_PRESETS) {
      for (const alg of algorithms) {
        const result = await generateJwt({
          payload: preset.payload as Record<string, never>,
          algorithm: alg,
          lifetimeSeconds: 60,
        });
        const parsed = parseJwt(result.token);
        expect(parsed.ok, `${preset.id}+${alg}`).toBe(true);
        if (!parsed.ok) continue;
        expect(parsed.token.header.alg).toBe(alg);
        // analyzer must not throw on any generator output
        expect(() => analyzeSecurity(parsed.token)).not.toThrow();
      }
    }
  });

  it('admin preset triggers the suspicious-claims heuristic', async () => {
    const admin = JWT_PRESETS.find((p) => p.id === 'admin');
    expect(admin).toBeDefined();
    if (!admin) return;
    const result = await generateJwt({
      payload: admin.payload as Record<string, never>,
      algorithm: 'HS256',
      lifetimeSeconds: 60,
    });
    const parsed = parseJwt(result.token);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const warnings = analyzeSecurity(parsed.token).map((w) => w.id);
    expect(warnings).toContain('suspicious-claims');
  });
});
