import { levelFor } from '../../lib/progress/derive';
import { useProgress } from './useProgress';

export default function HeaderStatus() {
  const p = useProgress();
  if (!p) return null;
  const level = levelFor(p.xp);
  return (
    <a className="status mono" href="/profile">
      <span title={level.name}>
        {level.numeral} · {p.xp} XP
      </span>
      <span>{p.streak.current}-day streak</span>
    </a>
  );
}
