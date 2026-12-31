import { describe, expect, it } from 'vitest';
import { apply } from '../../src/lib/progress/apply';
import { BADGES } from '../../src/lib/progress/badges';
import { derive, levelFor, LEVELS } from '../../src/lib/progress/derive';
import { questFor, QUESTS } from '../../src/lib/progress/quests';
import { streakFor } from '../../src/lib/progress/streak';
import { emptyState, type ProgressEvent, type ProgressState } from '../../src/lib/progress/types';
import { importProgress } from '../../src/lib/safe/progress';
import { at, catalogue } from './fixtures';

const play = (events: ProgressEvent[], start: ProgressState = emptyState()) =>
  events.reduce((s, e) => apply(s, e, catalogue).state, start);
const xp = (s: ProgressState, today = '2026-06-01') => derive(s.events, catalogue, today).xp;
const days = (from: string, n: number) =>
  Array.from({ length: n }, (_, i) =>
    new Date(Date.parse(`${from}T12:00:00Z`) + i * 86_400_000).toISOString().slice(0, 10),
  );
const moduleDone = (key: string, day = '2026-06-01') => {
  const m = catalogue.modules.find((x) => x.key === key)!;
  return [
    ...m.sections.map((s) => at(`section:${key}:${s}`, day)),
    ...m.diagrams.map((d) => at(`diagram:${key}:${d}`, day)),
    at(`quiz:${key}:pass`, day),
  ];
};

describe('XP reducer', () => {
  it('awards each event once', () => {
    const first = apply(emptyState(), at('section:rag-01:problem'), catalogue);
    expect(first.rewards).toContainEqual({ type: 'xp', amount: 5 });
    const again = apply(first.state, at('section:rag-01:problem', '2026-06-02'), catalogue);
    expect(again.state).toBe(first.state);
    expect(again.rewards).toEqual([]);
  });
  it('ignores ids the catalogue does not know', () => {
    expect(apply(emptyState(), at('section:rag-99:problem'), catalogue).rewards).toEqual([]);
  });
  it('is pure', () => {
    const state = emptyState();
    apply(state, at('section:rag-01:problem'), catalogue);
    expect(state.events).toEqual([]);
  });
  it('follows the table in BRIEF 7', () => {
    expect(xp(play([at('diagram:rag-01:rag-two-phase')]))).toBe(20);
    expect(xp(play([at('quiz:rag-01:q1', '2026-06-01', { ok: true })]))).toBe(10);
    expect(xp(play([at('quiz:rag-01:q1', '2026-06-01', { ok: false })]))).toBe(0);
    expect(xp(play([at('quiz:rag-01:perfect')]))).toBeGreaterThanOrEqual(25);
  });
  it('only the first answer counts', () => {
    const s = play([
      at('quiz:rag-01:q1', '2026-06-01', { ok: false }),
      at('quiz:rag-01:q1', '2026-06-01', { ok: true }),
    ]);
    expect(xp(s)).toBe(0);
  });
  it('pays 50 for completing a module and says so once', () => {
    const events = moduleDone('rag-01');
    const before = play(events.slice(0, -1));
    const last = apply(before, events.at(-1)!, catalogue);
    expect(last.rewards).toContainEqual({ type: 'module', key: 'rag-01' });
    expect(last.rewards).toContainEqual({ type: 'badge', id: 'first-retrieval' });
    // 7 sections, 1 diagram, completion (a daily quest may add 30).
    expect([105, 135]).toContain(xp(last.state));
  });
  it('pays the boss drill 100 plus the score share, only when unlocked', () => {
    const locked = apply(emptyState(), at('boss:rag', '2026-06-01', { score: 24 }), catalogue);
    expect(locked.rewards).toEqual([]);
    const ready = play(
      catalogue.modules
        .filter((m) => m.topic === 'rag')
        .slice(0, 9)
        .flatMap((m) => moduleDone(m.key)),
    );
    const done = apply(ready, at('boss:rag', '2026-06-01', { score: 24 }), catalogue);
    expect(done.rewards).toContainEqual({ type: 'xp', amount: 175 });
    expect(done.rewards).toContainEqual({ type: 'badge', id: 'boss-slayer' });
  });
});

describe('levels', () => {
  it.each([
    [0, 'Prompt Apprentice'],
    [299, 'Prompt Apprentice'],
    [300, 'Context Crafter'],
    [800, 'Retrieval Ranger'],
    [1600, 'Agent Wrangler'],
    [3000, 'Eval Sentinel'],
    [4999, 'Eval Sentinel'],
    [5000, 'AI Architect'],
  ])('%i XP is %s', (points, name) => expect(levelFor(points).name).toBe(name));
  it('has six ranks with roman numerals', () => {
    expect(LEVELS.map((l) => l.numeral)).toEqual(['I', 'II', 'III', 'IV', 'V', 'VI']);
  });
});

describe('streaks and freezes', () => {
  it('counts consecutive local days, across month and year ends', () => {
    expect(streakFor(days('2026-12-30', 4), '2027-01-02').current).toBe(4);
  });
  it('keeps yesterday alive until today is over', () => {
    expect(streakFor(days('2026-06-01', 3), '2026-06-04').current).toBe(3);
  });
  it('ends after a missed day without a freeze', () => {
    expect(streakFor(days('2026-06-01', 3), '2026-06-05').current).toBe(0);
  });
  it('earns one freeze per 7 days and spends it on a missed day', () => {
    expect(streakFor(days('2026-06-01', 7), '2026-06-07').freezes).toBe(1);
    const gap = [...days('2026-06-01', 7), '2026-06-09'];
    expect(streakFor(gap, '2026-06-09')).toMatchObject({ current: 8, freezes: 0 });
    expect(streakFor(gap, '2026-06-09').frozen).toEqual(['2026-06-08']);
  });
  it('never holds more than 2 freezes', () => {
    expect(streakFor(days('2026-06-01', 35), '2026-07-05').freezes).toBe(2);
  });
  it('remembers the longest run', () => {
    expect(streakFor(days('2026-01-01', 30), '2026-06-01')).toMatchObject({
      current: 0,
      longest: 30,
    });
  });
});

describe('daily quest', () => {
  it('is the same all day and rotates', () => {
    expect(questFor('2026-06-01')).toEqual(questFor('2026-06-01'));
    expect(new Set(days('2026-06-01', 10).map((d) => questFor(d).id)).size).toBe(QUESTS.length);
  });
  it('pays 30 once when met', () => {
    const day = days('2026-06-01', 10).find((d) => questFor(d).id === 'two-diagrams')!;
    const s = play([at('diagram:rag-02:rag-02-d', day), at('diagram:rag-03:rag-03-d', day)]);
    expect(s.events.map((e) => e.id)).toContain(`quest:${day}`);
    expect(xp(s, day)).toBe(70);
  });
});

describe('badges', () => {
  it('offers at least 15, each with a hint', () => {
    expect(BADGES.length).toBeGreaterThanOrEqual(15);
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
    expect(BADGES.every((b) => b.hint && b.mark)).toBe(true);
  });
  it('awards Fusion Reactor from its feat event', () => {
    const r = apply(emptyState(), at('feat:rrf-fusion'), catalogue);
    expect(r.rewards).toContainEqual({ type: 'badge', id: 'fusion-reactor' });
  });
});

describe('forged imports', () => {
  const file = (events: ProgressEvent[]) =>
    JSON.stringify({ app: 'latent-quest', v: 1, exportedAt: '2026-06-02', events });
  it('drops a boss drill that was never unlocked and a quest that was not met', () => {
    const r = importProgress(
      file([at('boss:rag', '2026-06-01', { score: 32 }), at('quest:2026-06-01')]),
      catalogue,
      Date.parse('2026-06-02T00:00:00Z'),
    );
    expect(r.ok && r.state.events).toEqual([]);
  });
});
