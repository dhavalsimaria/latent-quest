import { Ruler } from '../ui/Ruler';
import { useProgress } from './useProgress';

export interface ModuleLink {
  key: string;
  href: string;
  title: string;
}

/** Topic ruler, "x of y", the per-module dot row and the Continue button. */
export default function TopicProgress({
  title,
  modules,
  cta = true,
}: {
  title: string;
  modules: ModuleLink[];
  cta?: boolean;
}) {
  const p = useProgress();
  const status = (m: ModuleLink) => p?.modules[m.key]?.status ?? 'new';
  const done = modules.filter((m) => status(m) === 'done').length;
  const next = modules.find((m) => status(m) !== 'done') ?? modules[0];
  const started = modules.some((m) => status(m) !== 'new');
  return (
    <div>
      <Ruler done={done} total={modules.length} label={`${title} modules complete`} />
      <p className="mono" data-testid="topic-count">
        {done} of {modules.length}
      </p>
      <ul className="dots" aria-label={`${title}, module by module`}>
        {modules.map((m) => (
          <li key={m.key}>
            <a className="dot" data-state={status(m)} href={m.href}>
              <span className="sr-only">
                {m.title}: {{ new: 'not started', started: 'in progress', done: 'done' }[status(m)]}
              </span>
            </a>
          </li>
        ))}
      </ul>
      {cta && next && (
        <a className="btn" href={next.href}>
          {started ? 'Continue' : 'Start'} <span className="sr-only">{title}:</span> · {next.title}
        </a>
      )}
    </div>
  );
}
