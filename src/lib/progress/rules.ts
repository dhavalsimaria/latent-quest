// Which events are possible. Shared by the live reducer and by import and storage loading.
import { derive, drillGate } from './derive';
import { questMet } from './quests';
import { TOPIC_IDS, type Catalogue, type ProgressEvent } from './types';

/** Every content-bound event id the current catalogue allows. */
export function knownIds(catalogue: Catalogue): Set<string> {
  const ids = new Set<string>(['feat:rrf-fusion']);
  for (const m of catalogue.modules) {
    for (const s of m.sections) ids.add(`section:${m.key}:${s}`);
    for (const d of m.diagrams) ids.add(`diagram:${m.key}:${d}`);
    for (const q of m.quiz) ids.add(`quiz:${m.key}:${q}`);
    ids.add(`quiz:${m.key}:pass`);
    ids.add(`quiz:${m.key}:perfect`);
  }
  for (const t of TOPIC_IDS) ids.add(`boss:${t}`);
  return ids;
}

const QUEST = /^quest:(\d{4}-\d{2}-\d{2})$/;

/** Unknown, duplicate or impossible events are removed. */
export function possibleEvents(
  events: readonly ProgressEvent[],
  catalogue: Catalogue,
): ProgressEvent[] {
  const known = knownIds(catalogue);
  const seen = new Set<string>();
  const plain = events.filter((e) => {
    const quest = QUEST.exec(e.id);
    if (quest ? quest[1] !== e.d : !known.has(e.id)) return false;
    // Each extra field belongs to exactly one kind of event.
    if ((e.ok !== undefined) !== /^quiz:[\w-]+:q\d$/.test(e.id)) return false;
    if ((e.score !== undefined) !== e.id.startsWith('boss:')) return false;
    if (seen.has(e.id)) return false;
    seen.add(e.id);
    return true;
  });
  const base = plain.filter((e) => !e.id.startsWith('boss:') && !QUEST.test(e.id));
  const progress = derive(base, catalogue, '2000-01-01');
  return plain.filter((e) => {
    if (e.id.startsWith('boss:'))
      return drillGate(progress, catalogue, e.id.slice(5) as never).open;
    if (QUEST.test(e.id)) return questMet(base, e.d);
    return true;
  });
}
