import { site } from '../../config/site';
import { scaleLinear } from 'd3-scale';
import { useRef, useState } from 'react';
import { BADGES } from '../../lib/progress/badges';
import { derive, levelFor, LEVELS } from '../../lib/progress/derive';
import { drillKey } from '../../lib/progress/drill';
import { $progress, CORRUPT_KEY, localDay } from '../../lib/progress/store';
import { addDays } from '../../lib/progress/streak';
import { emptyState, TOPIC_IDS, type ProgressState } from '../../lib/progress/types';
import { MAX_IMPORT_BYTES } from '../../lib/safe/json';
import { exportProgress, importProgress } from '../../lib/safe/progress';
import { RankPlate } from '../ui/RankPlate';
import { Seal } from '../ui/Seal';
import { useProgress } from './useProgress';

const ERRORS = {
  'too-large': `That file is over ${MAX_IMPORT_BYTES / 1024} KB, so it was not read.`,
  'not-json': 'That file is not JSON.',
  invalid: `That file is not a ${site.name} export.`,
} as const;

export default function Profile() {
  const p = useProgress();
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState<{ state: ProgressState; dropped: number } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  if (!p) return <p className="plate">Reading your progress…</p>;

  const today = localDay();
  const level = levelFor(p.xp);
  const days = Array.from({ length: 30 }, (_, i) => addDays(today, i - 29));
  const totals = [addDays(today, -30), ...days].map(
    (day) =>
      derive(
        p.events.filter((e) => e.d <= day),
        p.catalogue,
        day,
      ).xp,
  );
  const daily = days.map((day, i) => ({ day, xp: Math.max(0, totals[i + 1]! - totals[i]!) }));
  const y = scaleLinear([0, Math.max(50, ...daily.map((d) => d.xp))], [130, 10]).nice();

  const download = () => {
    const blob = new Blob([exportProgress($progress.get(), p.catalogue)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `latent-quest-progress-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage('Exported.');
  };

  const choose = async (f: File) => {
    setPending(null);
    // Check the size before reading the file into memory.
    if (f.size > MAX_IMPORT_BYTES) return setMessage(ERRORS['too-large']);
    const result = importProgress(await f.text(), p.catalogue);
    if (!result.ok) return setMessage(ERRORS[result.error]);
    setMessage('');
    setPending(result);
  };

  const reset = () => {
    $progress.set(emptyState());
    try {
      for (const t of TOPIC_IDS) localStorage.removeItem(drillKey(t));
      localStorage.removeItem(CORRUPT_KEY);
    } catch {
      /* nothing stored, nothing to remove */
    }
    setConfirmReset(false);
    setMessage('Progress erased from this browser.');
  };

  const stats = [
    ['Modules complete', Object.values(p.modules).filter((m) => m.complete).length],
    ['Diagrams explored', Object.values(p.modules).reduce((n, m) => n + m.explored.length, 0)],
    ['First answers right', p.answersRight],
    ['Perfect quizzes', p.perfects],
    ['Longest streak', p.streak.longest],
  ] as const;

  return (
    <div className="profile">
      <section className="plate rank-row" aria-label="Rank">
        <RankPlate numeral={level.numeral} name={level.name} />
        <div>
          <h2>{level.name}</h2>
          <p className="mono">
            {p.xp} XP
            {level.next ? ` · next: ${LEVELS[level.index + 1]!.name} at ${level.next}` : ''}
          </p>
        </div>
      </section>

      <section aria-labelledby="xp-h">
        <h2 id="xp-h">Last 30 days</h2>
        <svg
          className="chart"
          viewBox="0 0 640 160"
          role="img"
          aria-label={`XP earned per day over 30 days, ${daily.reduce((n, d) => n + d.xp, 0)} in total`}
        >
          {y.ticks(3).map((t) => (
            <g key={t}>
              <line className="axis" x1="40" x2="636" y1={y(t)} y2={y(t)} />
              <text x="34" y={y(t) + 4} textAnchor="end">
                {t}
              </text>
            </g>
          ))}
          {daily.map((d, i) => (
            <rect
              key={d.day}
              className="bar-a"
              x={43 + i * 19.8}
              width="13"
              y={y(d.xp)}
              height={130 - y(d.xp)}
            >
              <title>{`${d.day}: ${d.xp} XP`}</title>
            </rect>
          ))}
          <text x="43" y="150">
            {days[0]}
          </text>
          <text x="636" y="150" textAnchor="end">
            {today}
          </text>
        </svg>
      </section>

      <dl className="title-block">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt className="label">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="seals-h">
        <h2 id="seals-h">
          Seals{' '}
          <span className="mono muted">
            {p.badges.length} of {BADGES.length}
          </span>
        </h2>
        <ul className="seals">
          {BADGES.map((b) => {
            const has = p.badges.includes(b.id);
            return (
              <li key={b.id}>
                <Seal mark={b.mark} name={b.name} locked={!has} />
                <strong>{b.name}</strong>
                <span className="muted">{has ? 'Earned' : b.hint}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="plate data" aria-labelledby="data-h">
        <h2 id="data-h">Your data</h2>
        <p className="muted">
          Progress lives only in this browser. Export it to move it or keep a copy. An imported file
          is checked, and XP and seals are recalculated from what it records.
        </p>
        <div className="presets">
          <button type="button" className="btn" onClick={download}>
            Export progress (JSON)
          </button>
          <button
            type="button"
            className="btn"
            data-variant="line"
            onClick={() => file.current?.click()}
          >
            Import progress
          </button>
          <input
            ref={file}
            className="sr-only"
            type="file"
            accept="application/json,.json"
            aria-label="Choose a progress file to import"
            tabIndex={-1}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void choose(f);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            className="btn"
            data-variant="line"
            onClick={() => setConfirmReset(true)}
          >
            Reset
          </button>
        </div>
        {pending && (
          <div role="group" aria-label="Confirm import">
            <p>
              The file holds {pending.state.events.length} valid records
              {pending.dropped > 0 && `; ${pending.dropped} were not possible and will be ignored`}.
              Replace what is in this browser?
            </p>
            <div className="presets">
              <button
                type="button"
                className="tool"
                onClick={() => {
                  $progress.set(pending.state);
                  setPending(null);
                  setMessage('Imported.');
                }}
              >
                Replace my progress
              </button>
              <button type="button" className="tool" onClick={() => setPending(null)}>
                Keep what I have
              </button>
            </div>
          </div>
        )}
        {confirmReset && (
          <div role="group" aria-label="Confirm reset">
            <p>This erases XP, seals, streak and drill notes. There is no undo.</p>
            <div className="presets">
              <button type="button" className="tool" onClick={reset}>
                Erase everything
              </button>
              <button type="button" className="tool" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}
        <p role="status" className="mono">
          {message}
        </p>
      </section>
    </div>
  );
}
