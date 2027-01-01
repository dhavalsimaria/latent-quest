import { derive, levelFor } from './derive';
import { questMet } from './quests';
import { possibleEvents } from './rules';
import type { Catalogue, ProgressEvent, ProgressState } from './types';

export type Reward =
  | { type: 'xp'; amount: number }
  | { type: 'module'; key: string }
  | { type: 'badge'; id: string }
  | { type: 'level'; index: number }
  | { type: 'quest' };

/** Pure and idempotent: an event already in the log, or impossible, changes nothing. */
export function apply(
  state: ProgressState,
  event: ProgressEvent,
  catalogue: Catalogue,
): { state: ProgressState; rewards: Reward[] } {
  const same = { state, rewards: [] as Reward[] };
  if (state.events.some((e) => e.id === event.id)) return same;
  let events = [...state.events, event];
  if (!possibleEvents(events, catalogue).some((e) => e.id === event.id)) return same;

  const before = derive(state.events, catalogue, event.d);
  let after = derive(events, catalogue, event.d);
  const rewards: Reward[] = [];
  if (after.xp > before.xp) rewards.push({ type: 'xp', amount: after.xp - before.xp });

  const quest = `quest:${event.d}`;
  if (!events.some((e) => e.id === quest) && questMet(events, event.d)) {
    events = [...events, { id: quest, t: event.t, d: event.d }];
    after = derive(events, catalogue, event.d);
    rewards.push({ type: 'quest' });
  }

  for (const [key, m] of Object.entries(after.modules))
    if (m.complete && !before.modules[key]?.complete) rewards.push({ type: 'module', key });
  for (const id of after.badges)
    if (!before.badges.includes(id)) rewards.push({ type: 'badge', id });
  const level = levelFor(after.xp).index;
  if (level > levelFor(before.xp).index) rewards.push({ type: 'level', index: level });

  return { state: { v: 1, events }, rewards };
}
