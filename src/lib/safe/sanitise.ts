import { possibleEvents } from '../progress/rules';
import type { Catalogue, ProgressEvent } from '../progress/types';

const EARLIEST = Date.UTC(2025, 0, 1);
const CLOCK_SLACK = 36 * 3600 * 1000;

/** A local day can differ from the UTC day of the same instant by one. */
function dayMatches(t: number, d: string): boolean {
  const day = Date.parse(`${d}T12:00:00Z`);
  return Number.isFinite(day) && Math.abs(day - t) <= CLOCK_SLACK;
}

/** Keeps only events that could really have happened: plausibly dated, known, unique, earned. */
export function sanitiseEvents(
  events: readonly ProgressEvent[],
  catalogue: Catalogue,
  now: number,
): ProgressEvent[] {
  return possibleEvents(
    events.filter((e) => e.t >= EARLIEST && e.t <= now + CLOCK_SLACK && dayMatches(e.t, e.d)),
    catalogue,
  );
}
