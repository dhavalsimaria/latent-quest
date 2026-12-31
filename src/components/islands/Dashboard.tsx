import { levelFor } from '../../lib/progress/derive';
import { questCount, questFor } from '../../lib/progress/quests';
import { addDays } from '../../lib/progress/streak';
import { localDay } from '../../lib/progress/store';
import { RankPlate } from '../ui/RankPlate';
import { Ruler } from '../ui/Ruler';
import { useProgress } from './useProgress';

/** Rank, streak calendar and today's quest. */
export default function Dashboard({ start }: { start: string }) {
  const p = useProgress();
  if (!p) return <div className="board" />;
  const today = localDay();
  const level = levelFor(p.xp);
  const quest = questFor(today);
  const done = questCount(p.events, today);
  const active = new Set(p.events.map((e) => e.d));
  const frozen = new Set(p.streak.frozen);
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13));

  if (p.events.length === 0)
    return (
      <div className="plate zero">
        <svg viewBox="0 0 120 80" width="120" height="80" aria-hidden="true">
          <path d="M8 72 V8 H112 V72 Z M8 58 H112 M80 58 V72" fill="none" />
          <path d="M20 46 L44 18 L44 46 Z" fill="none" />
        </svg>
        <div>
          <h2>A clean sheet</h2>
          <p className="muted">
            Nothing drawn yet. Read a section, operate a diagram or answer a question and your rank,
            streak and daily quest appear here. It all stays in this browser.
          </p>
          <a className="btn" href={start}>
            Begin with Naive RAG
          </a>
        </div>
      </div>
    );

  return (
    <div className="board">
      <section className="plate" aria-label="Rank">
        <div className="rank-row">
          <RankPlate numeral={level.numeral} name={level.name} />
          <div>
            <p className="label">Rank {level.numeral}</p>
            <h2>{level.name}</h2>
          </div>
        </div>
        <Ruler done={level.next ? p.xp - level.at : 1} total={1} label="XP towards the next rank" />
        <p className="mono">
          {p.xp} XP{level.next ? ` · ${level.next - p.xp} to the next rank` : ' · top rank'}
        </p>
      </section>
      <section className="plate" aria-label="Streak">
        <p className="label">Streak</p>
        <p className="readout">
          {p.streak.current} {p.streak.current === 1 ? 'day' : 'days'}
        </p>
        <ul className="calendar" aria-label="The last 14 days">
          {days.map((d) => (
            <li key={d} data-state={active.has(d) ? 'ink' : frozen.has(d) ? 'frozen' : 'blank'}>
              <span className="mono">{Number(d.slice(8))}</span>
              <span className="sr-only">
                {active.has(d) ? 'active' : frozen.has(d) ? 'covered by a freeze' : 'no activity'}
              </span>
            </li>
          ))}
        </ul>
        <p className="label">{p.streak.freezes} of 2 freezes held · one per 7 days</p>
      </section>
      <section className="plate" aria-label="Daily quest">
        <p className="label">Today’s quest · +30 XP</p>
        <h3>{quest.title}</h3>
        <Ruler done={done} total={quest.target} label="Daily quest progress" />
        <p className="mono">
          {done >= quest.target ? 'Done for today' : `${done} of ${quest.target}`}
        </p>
      </section>
    </div>
  );
}
