/**
 * A small, dependency-free JSON tokenizer used by the decoded viewers
 * to render syntax-highlighted JSON without resorting to innerHTML.
 *
 * Tokens are produced from a *serialized* JSON string (already indented by
 * `JSON.stringify`) so this never has to re-implement JSON parsing rules.
 */

export type JsonTokenKind =
  | 'key'
  | 'string'
  | 'number'
  | 'boolean'
  | 'null'
  | 'punctuation'
  | 'whitespace';

export interface JsonToken {
  readonly kind: JsonTokenKind;
  readonly text: string;
}

/** Serialize a value to indented JSON. Returns null when serialization fails. */
export function safeStringify(value: unknown, indent = 2): string | null {
  try {
    return JSON.stringify(value, replacer, indent);
  } catch {
    return null;
  }
}

function replacer(_key: string, value: unknown): unknown {
  if (typeof value === 'bigint') {
    return value.toString();
  }
  return value;
}

const STRING_RE = /"(?:[^"\\]|\\.)*"(\s*:)?/y;
const NUMBER_RE = /-?(?:\d+)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
const KEYWORD_RE = /true|false|null/y;
const PUNCT_RE = /[{}[\],:]/y;
const WHITESPACE_RE = /\s+/y;

/** Tokenize an indented JSON string. */
export function tokenizeJson(input: string): JsonToken[] {
  const tokens: JsonToken[] = [];
  let i = 0;
  while (i < input.length) {
    STRING_RE.lastIndex = i;
    const stringMatch = STRING_RE.exec(input);
    if (stringMatch && stringMatch.index === i) {
      const isKey = stringMatch[1] !== undefined;
      if (isKey) {
        // Strip the trailing colon (and any whitespace) so we can emit it separately.
        const colonStart = stringMatch[0].indexOf(':');
        const literal = stringMatch[0].slice(0, stringMatch[0].lastIndexOf('"') + 1);
        tokens.push({ kind: 'key', text: literal });
        const between = stringMatch[0].slice(literal.length, colonStart);
        if (between.length > 0) {
          tokens.push({ kind: 'whitespace', text: between });
        }
        tokens.push({ kind: 'punctuation', text: ':' });
      } else {
        tokens.push({ kind: 'string', text: stringMatch[0] });
      }
      i += stringMatch[0].length;
      continue;
    }

    NUMBER_RE.lastIndex = i;
    const numberMatch = NUMBER_RE.exec(input);
    if (numberMatch && numberMatch.index === i) {
      tokens.push({ kind: 'number', text: numberMatch[0] });
      i += numberMatch[0].length;
      continue;
    }

    KEYWORD_RE.lastIndex = i;
    const keywordMatch = KEYWORD_RE.exec(input);
    if (keywordMatch && keywordMatch.index === i) {
      tokens.push({
        kind: keywordMatch[0] === 'null' ? 'null' : 'boolean',
        text: keywordMatch[0],
      });
      i += keywordMatch[0].length;
      continue;
    }

    PUNCT_RE.lastIndex = i;
    const punctMatch = PUNCT_RE.exec(input);
    if (punctMatch && punctMatch.index === i) {
      tokens.push({ kind: 'punctuation', text: punctMatch[0] });
      i += 1;
      continue;
    }

    WHITESPACE_RE.lastIndex = i;
    const wsMatch = WHITESPACE_RE.exec(input);
    if (wsMatch && wsMatch.index === i) {
      tokens.push({ kind: 'whitespace', text: wsMatch[0] });
      i += wsMatch[0].length;
      continue;
    }

    // Defensive fallback — emit a single character so we never infinite-loop.
    tokens.push({ kind: 'whitespace', text: input[i] });
    i += 1;
  }
  return tokens;
}
