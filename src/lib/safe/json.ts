export const MAX_IMPORT_BYTES = 256 * 1024;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export type ParseResult =
  { ok: true; value: unknown } | { ok: false; error: 'too-large' | 'not-json' };

/** JSON.parse with a byte limit and prototype-bearing keys removed. Never throws. */
export function parseBounded(text: string, maxBytes = MAX_IMPORT_BYTES): ParseResult {
  if (text.length > maxBytes || new TextEncoder().encode(text).length > maxBytes) {
    return { ok: false, error: 'too-large' };
  }
  try {
    const value: unknown = JSON.parse(text, (key, v: unknown) =>
      DANGEROUS_KEYS.has(key) ? undefined : v,
    );
    return { ok: true, value };
  } catch {
    return { ok: false, error: 'not-json' };
  }
}
