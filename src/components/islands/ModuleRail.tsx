import { Ruler } from '../ui/Ruler';
import RewardStrip from './RewardStrip';
import { useProgress } from './useProgress';

/** The slim sticky bar in the reader: this module's sections and the topic's modules. */
export default function ModuleRail({
  moduleKey,
  topic,
  sections,
}: {
  moduleKey: string;
  topic: string;
  sections: number;
}) {
  const p = useProgress();
  const m = p?.modules[moduleKey];
  const t = p?.topics[topic as keyof typeof p.topics];
  return (
    <>
      <div className="wrap title-block">
        <div>
          <span className="label">
            {m?.complete ? 'Module complete' : `Module ${m?.seen ?? 0}/${m?.sections ?? sections}`}
          </span>
          <Ruler
            done={m?.seen ?? 0}
            total={m?.sections ?? sections}
            label="Sections read in this module"
          />
        </div>
        <div>
          <span className="label" data-testid="topic-count">
            Topic {t?.done ?? 0} of {t?.total ?? '…'}
          </span>
          <Ruler done={t?.done ?? 0} total={t?.total ?? 1} label="Modules complete in this topic" />
        </div>
      </div>
      <div className="wrap">
        <RewardStrip />
      </div>
    </>
  );
}
