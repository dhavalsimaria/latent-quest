import { motion, useReducedMotion } from 'motion/react';

/** An embossed stamp. `stamp` presses it in once; reduced motion shows the finished seal. */
export function Seal({
  mark,
  name,
  locked = false,
  stamp = false,
}: {
  mark: string;
  name: string;
  locked?: boolean;
  stamp?: boolean;
}) {
  const still = useReducedMotion();
  const face = (
    <svg
      className="seal"
      viewBox="0 0 100 100"
      role="img"
      aria-label={locked ? `${name} seal, not yet earned` : `${name} seal`}
      data-locked={locked}
    >
      <g transform={locked ? undefined : 'rotate(-6 50 50)'}>
        <circle cx="50" cy="50" r="47" strokeWidth="2.5" />
        <circle cx="50" cy="50" r="40" strokeWidth="0.75" />
        {Array.from({ length: 36 }, (_, i) => {
          const a = (i / 36) * Math.PI * 2;
          const r = i % 3 ? 43 : 45;
          const at = (radius: number) => [
            (50 + Math.cos(a) * radius).toFixed(2),
            (50 + Math.sin(a) * radius).toFixed(2),
          ];
          const [x1, y1] = at(40);
          const [x2, y2] = at(r);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="1" />;
        })}
        <text x="50" y="58" textAnchor="middle" fontSize={mark.length > 2 ? 21 : 27}>
          {mark}
        </text>
        <path d="M28 68 H72" strokeWidth="1" />
        <path d="M28 32 H72" strokeWidth="1" />
      </g>
    </svg>
  );
  // Motion writes a style attribute, so it only wraps a seal being stamped in the browser.
  if (!stamp || still) return face;
  return (
    <motion.span
      className="stamp"
      initial={{ scale: 1.6, opacity: 0, rotate: -8 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 520, damping: 22 }}
    >
      {face}
    </motion.span>
  );
}
