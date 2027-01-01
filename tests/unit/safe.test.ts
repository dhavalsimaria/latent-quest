import { describe, expect, it } from 'vitest';
import { MAX_IMPORT_BYTES, parseBounded } from '../../src/lib/safe/json';
import { exportProgress, importProgress, loadStored } from '../../src/lib/safe/progress';
import { derive } from '../../src/lib/progress/derive';
import { catalogue, at } from './fixtures';

const good = () => ({
  app: 'latent-quest',
  v: 1,
  exportedAt: '2026-06-01T00:00:00.000Z',
  events: [at('section:rag-01:problem'), at('diagram:rag-01:rag-two-phase')],
});
const run = (o: unknown) => importProgress(JSON.stringify(o), catalogue, Date.UTC(2026, 5, 2));

describe('import security (BRIEF 10A)', () => {
  it('rejects an oversized file before parsing', () => {
    const r = importProgress('x'.repeat(MAX_IMPORT_BYTES + 1), catalogue);
    expect(r).toEqual({ ok: false, error: 'too-large' });
  });
  it('counts bytes, not characters', () => {
    const s = JSON.stringify({ a: '€'.repeat(100_000) });
    expect(parseBounded(s)).toEqual({ ok: false, error: 'too-large' });
  });
  it('rejects non-JSON', () => {
    expect(importProgress('<html></html>', catalogue)).toEqual({ ok: false, error: 'not-json' });
  });
  it('does not pollute Object.prototype', () => {
    const text =
      '{"__proto__":{"polluted":1},"constructor":{"prototype":{"polluted":1}},' +
      JSON.stringify(good()).slice(1);
    const r = importProgress(text, catalogue, Date.UTC(2026, 5, 2));
    expect(r.ok).toBe(true);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
  it('rejects unknown keys at any level', () => {
    expect(run({ ...good(), admin: true }).ok).toBe(false);
    expect(run({ ...good(), events: [{ ...at('section:rag-01:problem'), x: 1 }] }).ok).toBe(false);
  });
  it('recomputes inflated XP from events', () => {
    const r = run({ ...good(), xp: 999999 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(derive(r.state.events, catalogue, '2026-06-02').xp).toBe(25);
  });
  it('drops unknown badge, module, section and diagram ids', () => {
    const r = run({
      ...good(),
      badges: ['made-up-badge'],
      events: [
        ...good().events,
        at('section:rag-99:problem'),
        at('diagram:rag-01:not-a-diagram'),
        at('badge:made-up-badge'),
      ],
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.state.events).toHaveLength(2);
      expect(derive(r.state.events, catalogue, '2026-06-02').badges).not.toContain('made-up-badge');
    }
  });
  it('drops duplicates and future-dated events', () => {
    const future = { id: 'section:rag-01:quiz', t: Date.UTC(2030, 0, 1), d: '2030-01-01' };
    const r = run({ ...good(), events: [...good().events, good().events[0], future] });
    expect(r.ok && r.state.events.length).toBe(2);
  });
  it('rejects non-finite and oversized values', () => {
    expect(
      importProgress(JSON.stringify(good()).replace(/"t":\d+/, '"t":1e999'), catalogue).ok,
    ).toBe(false);
    expect(run({ ...good(), events: [{ ...at('x'.repeat(500)) }] }).ok).toBe(false);
    expect(run({ ...good(), events: Array(5000).fill(at('section:rag-01:problem')) }).ok).toBe(
      false,
    );
  });
  it('markup strings never survive as data', () => {
    const evil = '<img src=x onerror=alert(1)><script>alert(1)</script>';
    expect(run({ ...good(), badges: [evil] }).ok).toBe(true);
    const r = run({ ...good(), events: [at(evil)] });
    expect(r.ok && r.state.events.length).toBe(0);
    expect(run({ ...good(), app: evil }).ok).toBe(false);
  });
  it('round-trips an export', () => {
    const state = { v: 1 as const, events: good().events };
    const text = exportProgress(state, catalogue, Date.UTC(2026, 5, 2));
    const r = importProgress(text, catalogue, Date.UTC(2026, 5, 2));
    expect(r.ok && r.state.events).toEqual(state.events);
  });
});

describe('stored value security', () => {
  it('returns empty state when nothing is stored', () => {
    expect(loadStored(null, catalogue)).toEqual({ state: { v: 1, events: [] }, corrupt: false });
  });
  it.each(['{', '[]', '"x"', '{"v":1,"events":"no"}', '{"v":99,"events":[]}', 'null'])(
    'resets safely on %s',
    (raw) => {
      expect(loadStored(raw, catalogue)).toEqual({ state: { v: 1, events: [] }, corrupt: true });
    },
  );
  it('migrates a version 0 store', () => {
    const raw = JSON.stringify({
      v: 0,
      events: [{ id: 'section:rag-01:problem', t: Date.UTC(2026, 0, 5, 12) }],
    });
    const r = loadStored(raw, catalogue, Date.UTC(2026, 0, 6));
    expect(r.corrupt).toBe(false);
    expect(r.state.events[0]?.d).toBe('2026-01-05');
  });
});
