import { drillGate } from '../../lib/progress/derive';
import type { TopicId } from '../../lib/progress/types';
import { useProgress } from './useProgress';

export interface PathModule {
  key: string;
  href: string;
  title: string;
  summary: string;
  minutes: number;
}

/** The vertical path: every module open, the recommended next one marked. */
export default function TopicPath({ topic, modules }: { topic: TopicId; modules: PathModule[] }) {
  const p = useProgress();
  const next = p ? modules.find((m) => p.modules[m.key]?.status !== 'done') : undefined;
  const gate = p ? drillGate(p, p.catalogue, topic) : null;
  return (
    <>
      <ol className="path">
        {modules.map((m, i) => {
          const status = p?.modules[m.key]?.status ?? 'new';
          return (
            <li key={m.key} data-state={status} data-here={m === next}>
              <span className="path-no mono" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div>
                {m === next && <p className="label here">You are here</p>}
                <h2>
                  <a href={m.href}>{m.title}</a>
                </h2>
                <p className="muted">{m.summary}</p>
                <p className="label">
                  <span
                    className="stars"
                    role="img"
                    aria-label={`${p?.modules[m.key]?.stars ?? 0} of 3 stars: complete, perfect quiz, all diagrams`}
                  >
                    {[0, 1, 2].map((n) => (
                      <span key={n} data-on={n < (p?.modules[m.key]?.stars ?? 0)} />
                    ))}
                  </span>
                  {m.minutes} min ·{' '}
                  {{ new: 'not started', started: 'in progress', done: 'done' }[status]}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="plate boss">
        <p className="label">Boss drill · 45 minutes · rubric out of 32</p>
        {gate?.open || p?.bosses[topic] !== undefined ? (
          <a className="btn" href={`/topics/${topic}/drill`}>
            {p?.bosses[topic] !== undefined
              ? `Scored ${p.bosses[topic]} of 32: review`
              : 'Open the drill'}
          </a>
        ) : (
          <p>
            Opens after {gate?.need ?? '…'} modules are complete ({gate?.have ?? 0} so far).
          </p>
        )}
      </div>
    </>
  );
}
