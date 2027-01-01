// Everything the learner sees is computed here from the event log. Nothing derived is stored.
import { BADGES } from './badges';
import { streakFor, type Streak } from './streak';
import type { Catalogue, CatalogueModule, ProgressEvent, TopicId } from './types';
import { TOPIC_IDS } from './types';

export const XP = {
  section: 5,
  diagram: 20,
  answer: 10,
  perfect: 25,
  module: 50,
  boss: 100,
  quest: 30,
} as const;

export const LEVELS = [
  { at: 0, numeral: 'I', name: 'Prompt Apprentice' },
  { at: 300, numeral: 'II', name: 'Context Crafter' },
  { at: 800, numeral: 'III', name: 'Retrieval Ranger' },
  { at: 1600, numeral: 'IV', name: 'Agent Wrangler' },
  { at: 3000, numeral: 'V', name: 'Eval Sentinel' },
  { at: 5000, numeral: 'VI', name: 'AI Architect' },
] as const;

export function levelFor(xp: number) {
  const index = LEVELS.findLastIndex((l) => xp >= l.at);
  const level = LEVELS[index]!;
  return { ...level, index, next: LEVELS[index + 1]?.at ?? null };
}

export const bossXp = (score: number) => XP.boss + Math.round((score / 32) * 100);

export interface ModuleProgress {
  seen: number;
  sections: number;
  seenKeys: string[];
  explored: string[];
  passed: boolean;
  complete: boolean;
  stars: number;
  status: 'new' | 'started' | 'done';
}

export interface Derived {
  modules: Record<string, ModuleProgress>;
  topics: Record<TopicId, { done: number; total: number }>;
  xp: number;
  streak: Streak;
  badges: string[];
  bosses: Partial<Record<TopicId, number>>;
  answersRight: number;
  perfects: number;
}

function moduleProgress(m: CatalogueModule, ids: ReadonlySet<string>): ModuleProgress {
  const seenKeys = m.sections.filter((s) => ids.has(`section:${m.key}:${s}`));
  const explored = m.diagrams.filter((x) => ids.has(`diagram:${m.key}:${x}`));
  const passed = ids.has(`quiz:${m.key}:pass`);
  const allExplored = explored.length === m.diagrams.length;
  const complete = seenKeys.length === m.sections.length && allExplored && passed;
  const touched =
    seenKeys.length > 0 ||
    explored.length > 0 ||
    passed ||
    m.quiz.some((q) => ids.has(`quiz:${m.key}:${q}`));
  return {
    seen: seenKeys.length,
    sections: m.sections.length,
    seenKeys,
    explored,
    passed,
    complete,
    stars: Number(complete) + Number(ids.has(`quiz:${m.key}:perfect`)) + Number(allExplored),
    status: complete ? 'done' : touched ? 'started' : 'new',
  };
}

export function derive(
  events: readonly ProgressEvent[],
  catalogue: Catalogue,
  today: string,
): Derived {
  const ids = new Set(events.map((e) => e.id));
  const modules: Derived['modules'] = {};
  const topics = Object.fromEntries(
    TOPIC_IDS.map((t) => [t, { done: 0, total: 0 }]),
  ) as Derived['topics'];
  let xp = 0;

  for (const m of catalogue.modules) {
    const p = moduleProgress(m, ids);
    modules[m.key] = p;
    topics[m.topic].total += 1;
    if (p.complete) topics[m.topic].done += 1;
    xp += p.seen * XP.section + p.explored.length * XP.diagram + (p.complete ? XP.module : 0);
    if (ids.has(`quiz:${m.key}:perfect`)) xp += XP.perfect;
  }

  const bosses: Derived['bosses'] = {};
  let answersRight = 0;
  let quests = 0;
  for (const e of events) {
    if (e.ok === true) answersRight += 1;
    if (e.id.startsWith('quest:')) quests += 1;
    if (e.id.startsWith('boss:') && e.score !== undefined) {
      bosses[e.id.slice(5) as TopicId] = e.score;
      xp += bossXp(e.score);
    }
  }
  xp += answersRight * XP.answer + quests * XP.quest;

  const streak = streakFor(
    events.map((e) => e.d),
    today,
  );
  const perfects = events.filter((e) => e.id.endsWith(':perfect')).length;
  const of = (t: TopicId) => catalogue.modules.filter((m) => m.topic === t);
  const badges = BADGES.filter((b) =>
    b.earned({
      complete: (k) => modules[k]?.complete ?? false,
      topicDone: (t) => topics[t].total > 0 && topics[t].done === topics[t].total,
      allDiagrams: (t) =>
        of(t).length > 0 &&
        of(t).every((m) => modules[m.key]!.explored.length === m.diagrams.length),
      has: (id) => ids.has(id),
      perfects,
      longestStreak: streak.longest,
      bestBoss: Math.max(0, ...Object.values(bosses)),
    }),
  ).map((b) => b.id);

  return { modules, topics, xp, streak, badges, bosses, answersRight, perfects };
}

/** The boss drill opens once 75% of the topic's other modules are complete. */
export function drillGate(d: Derived, catalogue: Catalogue, topic: TopicId) {
  const all = catalogue.modules.filter((m) => m.topic === topic);
  // The highest-order module is the drill's own lesson; it does not count towards opening it.
  const last = Math.max(...all.map((m) => m.order));
  const others = all.filter((m) => m.order !== last);
  const need = Math.ceil(others.length * 0.75);
  const have = others.filter((m) => d.modules[m.key]?.complete).length;
  return { need, have, open: others.length > 0 && have >= need };
}
