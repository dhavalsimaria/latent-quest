import { useStore } from '@nanostores/react';
import { BADGES } from '../../lib/progress/badges';
import { LEVELS } from '../../lib/progress/derive';
import { $rewards } from '../../lib/progress/store';
import { RankPlate } from '../ui/RankPlate';
import { Seal } from '../ui/Seal';

/** One quiet line for XP, and at most one stamp per action. Never a modal. */
export default function RewardStrip() {
  const { seq, rewards } = useStore($rewards);
  if (!seq) return <p className="reward" role="status" />;
  const xp = rewards.reduce(
    (n, r) => n + (r.type === 'xp' ? r.amount : r.type === 'quest' ? 30 : 0),
    0,
  );
  const badge = rewards.find((r) => r.type === 'badge');
  const level = rewards.find((r) => r.type === 'level');
  const module = rewards.find((r) => r.type === 'module');
  const quest = rewards.some((r) => r.type === 'quest');
  const found = badge && BADGES.find((b) => b.id === badge.id);
  const rank = level && LEVELS[level.index];
  return (
    <p className="reward" role="status" key={seq}>
      {found ? (
        <Seal mark={found.mark} name={found.name} stamp />
      ) : module ? (
        <Seal mark="✓" name="Module complete" stamp />
      ) : rank ? (
        <RankPlate numeral={rank.numeral} name={rank.name} />
      ) : null}
      <span className="mono">
        {xp > 0 && <strong className="xp-pop">+{xp} XP</strong>}
        {module && ' · module complete'}
        {found && ` · seal: ${found.name}`}
        {rank && ` · rank ${rank.numeral}, ${rank.name}`}
        {quest && ' · daily quest done'}
      </span>
    </p>
  );
}
