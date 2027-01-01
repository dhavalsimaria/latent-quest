import { describe, expect, it } from 'vitest';
import { DRILL_SECONDS, loadDrill } from '../../src/lib/progress/drill';

describe('stored drill notes and timer are untrusted', () => {
  const fresh = { v: 1, notes: '', remaining: DRILL_SECONDS, revealed: false };
  it.each([
    null,
    '{',
    '[]',
    '{"v":1,"notes":5}',
    '{"v":1,"notes":"a","remaining":1e9,"revealed":false}',
    '{"v":1,"notes":"a","remaining":10,"revealed":false,"x":1}',
  ])('falls back to a fresh drill for %s', (raw) => expect(loadDrill(raw)).toEqual(fresh));
  it('keeps a valid record', () => {
    const d = { v: 1, notes: '<img src=x onerror=alert(1)>', remaining: 60, revealed: true };
    expect(loadDrill(JSON.stringify(d))).toEqual(d);
  });
  it('lasts 45 minutes', () => expect(DRILL_SECONDS).toBe(2700));
});
