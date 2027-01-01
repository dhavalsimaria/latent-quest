import type { ProgressEvent } from './types';

export interface Quest {
  id: string;
  title: string;
  target: number;
  counts: (e: ProgressEvent) => boolean;
}

export const QUESTS: Quest[] = [
  {
    id: 'two-diagrams',
    title: 'Explore 2 diagrams',
    target: 2,
    counts: (e) => e.id.startsWith('diagram:'),
  },
  {
    id: 'perfect-quiz',
    title: 'Pass a quiz with 5 out of 5',
    target: 1,
    counts: (e) => e.id.endsWith(':perfect'),
  },
  {
    id: 'formulae',
    title: 'Read a Rules and formulae section',
    target: 1,
    counts: (e) => e.id.startsWith('section:') && e.id.endsWith(':formulae'),
  },
  {
    id: 'five-sections',
    title: 'Read 5 sections',
    target: 5,
    counts: (e) => e.id.startsWith('section:'),
  },
  {
    id: 'five-answers',
    title: 'Get 5 first answers right',
    target: 5,
    counts: (e) => e.ok === true,
  },
];

export function questFor(day: string): Quest {
  const n = Math.round(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
  return QUESTS[n % QUESTS.length]!;
}

export function questCount(events: readonly ProgressEvent[], day: string): number {
  const q = questFor(day);
  return Math.min(q.target, events.filter((e) => e.d === day && q.counts(e)).length);
}

export const questMet = (events: readonly ProgressEvent[], day: string) =>
  questCount(events, day) >= questFor(day).target;
