import { z } from 'zod';
import { parseBounded } from '../safe/json';

z.config({ jitless: true });

export const DRILL_SECONDS = 45 * 60;
export const NOTES_MAX = 20_000;
export const drillKey = (topic: string) => `lq:boss:v1:${topic}`;

const schema = z.strictObject({
  v: z.literal(1),
  notes: z.string().max(NOTES_MAX),
  remaining: z.number().int().min(0).max(DRILL_SECONDS),
  revealed: z.boolean(),
});
export type Drill = z.infer<typeof schema>;

export function loadDrill(raw: string | null): Drill {
  const json = raw === null ? null : parseBounded(raw);
  const parsed = json?.ok ? schema.safeParse(json.value) : null;
  return parsed?.success
    ? parsed.data
    : { v: 1, notes: '', remaining: DRILL_SECONDS, revealed: false };
}
