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
export default function TopicPath({ modules }: { topic: TopicId; modules: PathModule[] }) {
  const p = useProgress();
  const next = p ? modules.find((m) => p.modules[m.key]?.status !== 'done') : undefined;
  return (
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
                {m.minutes} min ·{' '}
                {{ new: 'not started', started: 'in progress', done: 'done' }[status]}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
