import { z } from 'zod';
import { derive } from '../progress/derive';
import { emptyState, type Catalogue, type ProgressState } from '../progress/types';
import { parseBounded } from './json';
import { sanitiseEvents } from './sanitise';

// Zod would otherwise compile validators at runtime, which the CSP forbids.
z.config({ jitless: true });

const MAX_EVENTS = 3000;

const eventSchema = z.strictObject({
  id: z.string().max(120),
  t: z.number().int().nonnegative(),
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  ok: z.boolean().optional(),
  score: z.number().int().min(8).max(32).optional(),
});

const storedSchema = z.strictObject({
  v: z.literal(1),
  events: z.array(eventSchema).max(MAX_EVENTS),
});

const exportSchema = z.strictObject({
  app: z.literal('latent-quest'),
  v: z.literal(1),
  exportedAt: z.string().max(40),
  events: z.array(eventSchema).max(MAX_EVENTS),
  // Informational only. Totals are always recomputed from events.
  xp: z.number().optional(),
  badges: z.array(z.string().max(200)).max(100).optional(),
});

/** Version 0 events had no local day. */
function migrate(value: unknown): unknown {
  const v0 = z.object({
    v: z.literal(0),
    events: z.array(z.object({ id: z.string(), t: z.number().int().min(0).max(8e15) })),
  });
  const old = v0.safeParse(value);
  if (!old.success) return value;
  return {
    v: 1,
    events: old.data.events.map((e) => ({ ...e, d: new Date(e.t).toISOString().slice(0, 10) })),
  };
}

export function loadStored(
  raw: string | null,
  catalogue: Catalogue,
  now = Date.now(),
): { state: ProgressState; corrupt: boolean } {
  if (raw === null) return { state: emptyState(), corrupt: false };
  const json = parseBounded(raw, 1024 * 1024);
  const parsed = json.ok ? storedSchema.safeParse(migrate(json.value)) : null;
  if (!parsed?.success) return { state: emptyState(), corrupt: true };
  return {
    state: { v: 1, events: sanitiseEvents(parsed.data.events, catalogue, now) },
    corrupt: false,
  };
}

export type ImportResult =
  | { ok: true; state: ProgressState; dropped: number }
  | { ok: false; error: 'too-large' | 'not-json' | 'invalid' };

export function importProgress(text: string, catalogue: Catalogue, now = Date.now()): ImportResult {
  const json = parseBounded(text);
  if (!json.ok) return json;
  const parsed = exportSchema.safeParse(json.value);
  if (!parsed.success) return { ok: false, error: 'invalid' };
  const events = sanitiseEvents(parsed.data.events, catalogue, now);
  return { ok: true, state: { v: 1, events }, dropped: parsed.data.events.length - events.length };
}

export function exportProgress(
  state: ProgressState,
  catalogue: Catalogue,
  now = Date.now(),
): string {
  const today = new Date(now).toISOString().slice(0, 10);
  const { xp, badges } = derive(state.events, catalogue, today);
  return JSON.stringify({
    app: 'latent-quest',
    v: 1,
    exportedAt: new Date(now).toISOString(),
    xp,
    badges,
    events: state.events,
  });
}
