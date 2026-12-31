/** Days are local calendar dates; arithmetic is done on their UTC midnights so DST cannot skew it. */
const DAY = 86_400_000;
const num = (d: string) => Math.round(Date.parse(`${d}T00:00:00Z`) / DAY);
const str = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);

export const addDays = (d: string, n: number) => str(num(d) + n);

export interface Streak {
  current: number;
  longest: number;
  freezes: number;
  /** Missed days that a freeze covered, within runs. */
  frozen: string[];
}

export function streakFor(activeDays: Iterable<string>, today: string): Streak {
  const active = new Set([...activeDays].map(num));
  const end = num(today);
  const past = [...active].filter((d) => d <= end);
  let current = 0;
  let longest = 0;
  let freezes = 0;
  const frozen: string[] = [];
  for (let day = Math.min(...past); day <= end; day++) {
    if (active.has(day)) {
      current += 1;
      longest = Math.max(longest, current);
      if (current % 7 === 0) freezes = Math.min(2, freezes + 1);
    } else if (day < end) {
      // Today is still open, so it never breaks a streak.
      if (current > 0 && freezes > 0) {
        freezes -= 1;
        frozen.push(str(day));
      } else {
        current = 0;
      }
    }
  }
  return { current, longest, freezes, frozen };
}
