import type { Catalogue, ProgressEvent } from '../progress/types';

const EARLIEST = Date.UTC(2025, 0, 1);
const CLOCK_SLACK = 36 * 3600 * 1000;

/** Every event id that the current content allows. */
export function knownIds(catalogue: Catalogue): Set<string> {
  const ids = new Set<string>();
  for (const m of catalogue.modules) {
    for (const s of m.sections) ids.add(`section:${m.key}:${s}`);
    for (const d of m.diagrams) ids.add(`diagram:${m.key}:${d}`);
    ids.add(`quiz:${m.key}:pass`);
  }
  return ids;
}

/** A local day can differ from the UTC day of the same instant by one. */
function dayMatches(t: number, d: string): boolean {
  const day = Date.parse(`${d}T12:00:00Z`);
  return Number.isFinite(day) && Math.abs(day - t) <= CLOCK_SLACK;
}

/** Keeps only events that could really have happened: known, unique, plausibly dated. */
export function sanitiseEvents(
  events: readonly ProgressEvent[],
  catalogue: Catalogue,
  now: number,
): ProgressEvent[] {
  const known = knownIds(catalogue);
  const seen = new Set<string>();
  return events.filter((e) => {
    if (!known.has(e.id) || seen.has(e.id)) return false;
    if (e.t < EARLIEST || e.t > now + CLOCK_SLACK || !dayMatches(e.t, e.d)) return false;
    seen.add(e.id);
    return true;
  });
}
