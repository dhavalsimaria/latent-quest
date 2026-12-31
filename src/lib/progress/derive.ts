import type { Catalogue, CatalogueModule, ProgressEvent, TopicId } from './types';
import { TOPIC_IDS } from './types';

export interface ModuleProgress {
  seen: number;
  sections: number;
  seenKeys: string[];
  explored: string[];
  passed: boolean;
  complete: boolean;
  status: 'new' | 'started' | 'done';
}

export interface Derived {
  modules: Record<string, ModuleProgress>;
  topics: Record<TopicId, { done: number; total: number }>;
  xp: number;
  badges: string[];
}

export const XP = { section: 5, diagram: 20, module: 50 } as const;

function moduleProgress(m: CatalogueModule, ids: ReadonlySet<string>): ModuleProgress {
  const seenKeys = m.sections.filter((s) => ids.has(`section:${m.key}:${s}`));
  const explored = m.diagrams.filter((x) => ids.has(`diagram:${m.key}:${x}`));
  const passed = ids.has(`quiz:${m.key}:pass`);
  const complete =
    seenKeys.length === m.sections.length && explored.length === m.diagrams.length && passed;
  const touched = seenKeys.length > 0 || explored.length > 0 || passed;
  return {
    seen: seenKeys.length,
    sections: m.sections.length,
    seenKeys,
    explored,
    passed,
    complete,
    status: complete ? 'done' : touched ? 'started' : 'new',
  };
}

export function derive(
  events: readonly ProgressEvent[],
  catalogue: Catalogue,
  _today: string,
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
  }
  return { modules, topics, xp, badges: [] };
}
