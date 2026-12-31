import { useEffect, useState } from 'react';
import { CRITERIA, drills } from '../../config/drills';
import { bossXp, drillGate } from '../../lib/progress/derive';
import {
  drillKey,
  loadDrill,
  NOTES_MAX,
  DRILL_SECONDS,
  type Drill,
} from '../../lib/progress/drill';
import { record } from '../../lib/progress/store';
import type { TopicId } from '../../lib/progress/types';
import DiagramHost from './DiagramHost';
import RewardStrip from './RewardStrip';
import { useProgress } from './useProgress';

const clock = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

function save(topic: string, d: Drill) {
  try {
    localStorage.setItem(drillKey(topic), JSON.stringify(d));
  } catch {
    /* notes last for this tab only */
  }
}

function read(topic: string) {
  try {
    return loadDrill(localStorage.getItem(drillKey(topic)));
  } catch {
    return loadDrill(null);
  }
}

export default function DrillRoom({ topic }: { topic: TopicId }) {
  const p = useProgress();
  const drill = drills[topic];
  const [state, setState] = useState<Drill>(() => loadDrill(null));
  const [running, setRunning] = useState(false);
  const [marks, setMarks] = useState<number[]>(Array(CRITERIA.length).fill(0));

  useEffect(() => setState(read(topic)), [topic]);

  const update = (next: Partial<Drill>) =>
    setState((s) => {
      const merged = { ...s, ...next };
      save(topic, merged);
      return merged;
    });

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setState((s) => {
        const next = { ...s, remaining: Math.max(0, s.remaining - 1) };
        save(topic, next);
        return next;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, topic]);

  if (!p) return <p className="plate">Checking your progress…</p>;
  const gate = drillGate(p, p.catalogue, topic);
  const scored = p.bosses[topic];
  if (!gate.open && scored === undefined)
    return (
      <div className="plate">
        <p className="label">Locked</p>
        <p>
          The drill opens after {gate.need} modules of this set are complete. You have {gate.have}.
          Every module stays open in the meantime.
        </p>
        <p>
          <a href={`/topics/${topic}`}>Back to the path</a>
        </p>
      </div>
    );

  const total = marks.reduce((a, b) => a + b, 0);
  return (
    <div className="drill">
      <div className="plate">
        <p className="label">Time remaining</p>
        <p className="readout" role="timer">
          {clock(state.remaining)}
        </p>
        <div className="presets">
          <button
            type="button"
            className="tool"
            onClick={() => setRunning((r) => !r)}
            disabled={state.remaining === 0}
          >
            {running ? 'Pause' : state.remaining < DRILL_SECONDS ? 'Resume' : 'Start the clock'}
          </button>
          <button
            type="button"
            className="tool"
            onClick={() => {
              setRunning(false);
              update({ remaining: DRILL_SECONDS });
            }}
          >
            Restart
          </button>
        </div>
        {state.remaining === 0 && <p role="status">Time. Wrap up your notes and submit.</p>}
      </div>

      <label className="label" htmlFor="notes">
        Your design notes (saved in this browser)
      </label>
      <textarea
        id="notes"
        className="field mono"
        rows={16}
        maxLength={NOTES_MAX}
        value={state.notes}
        onChange={(e) => update({ notes: e.target.value })}
      />

      {!state.revealed ? (
        <button
          type="button"
          className="btn"
          onClick={() => {
            setRunning(false);
            update({ revealed: true });
          }}
        >
          Submit and show the reference
        </button>
      ) : (
        <>
          <h2>Reference architecture</h2>
          <p className="muted">
            One defensible answer, not the only one. Compare decisions, not boxes.
          </p>
          <DiagramHost id={drill.reference} />
          <h2>Score yourself</h2>
          {scored !== undefined ? (
            <p className="plate">
              Recorded: <strong className="mono">{scored} / 32</strong>, worth {bossXp(scored)} XP.
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                record(`boss:${topic}`, { score: total });
              }}
            >
              {CRITERIA.map((c, i) => (
                <fieldset key={c} className="plate">
                  <legend className="label">
                    {i + 1}. {c}
                  </legend>
                  <p>{drill.prompts[i]}</p>
                  <div className="presets">
                    {[1, 2, 3, 4].map((n) => (
                      <label key={n}>
                        <input
                          type="radio"
                          name={`c${i}`}
                          required
                          checked={marks[i] === n}
                          onChange={() => setMarks(marks.map((m, j) => (j === i ? n : m)))}
                        />{' '}
                        {n}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
              <p className="muted">
                1 missing · 2 mentioned · 3 sound with a gap · 4 would pass an architecture review.
              </p>
              <button type="submit" className="btn" disabled={marks.includes(0)}>
                Record my score
              </button>
            </form>
          )}
          <RewardStrip />
        </>
      )}
    </div>
  );
}
