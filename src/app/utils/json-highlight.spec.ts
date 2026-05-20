import { describe, expect, it } from 'vitest';

import { safeStringify, tokenizeJson } from './json-highlight';

describe('safeStringify', () => {
  it('serializes plain objects', () => {
    expect(safeStringify({ a: 1 })).toBe('{\n  "a": 1\n}');
  });

  it('returns null on circular references', () => {
    const ref: Record<string, unknown> = {};
    ref['self'] = ref;
    expect(safeStringify(ref)).toBeNull();
  });

  it('handles bigint values', () => {
    expect(safeStringify({ big: 10n })).toContain('"10"');
  });
});

describe('tokenizeJson', () => {
  it('marks keys distinctly from string values', () => {
    const tokens = tokenizeJson('{"sub":"me"}');
    expect(tokens.find((t) => t.text === '"sub"')?.kind).toBe('key');
    expect(tokens.find((t) => t.text === '"me"')?.kind).toBe('string');
    expect(tokens.find((t) => t.text === ':')?.kind).toBe('punctuation');
  });

  it('classifies numbers, booleans and nulls', () => {
    const tokens = tokenizeJson('{"n":1,"b":true,"x":null}');
    const kinds = new Set(tokens.map((t) => t.kind));
    expect(kinds.has('number')).toBe(true);
    expect(kinds.has('boolean')).toBe(true);
    expect(kinds.has('null')).toBe(true);
  });

  it('preserves indentation as whitespace tokens', () => {
    const tokens = tokenizeJson(safeStringify({ a: 1 }) ?? '');
    expect(tokens.some((t) => t.kind === 'whitespace' && t.text.includes('\n'))).toBe(true);
  });
});
