/** The progress bar: a drafting scale with one tick per unit. SVG attributes only (CSP). */
export function Ruler({ done, total, label }: { done: number; total: number; label: string }) {
  const n = Math.max(total, 1);
  const pct = (Math.min(done, n) / n) * 100;
  return (
    <svg
      className="ruler"
      viewBox="0 0 100 20"
      preserveAspectRatio="none"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      aria-valuetext={`${done} of ${total}`}
    >
      <rect className="track" x="0" y="0" width="100" height="7" />
      <rect className="fill" x="0" y="0" width={pct} height="7" />
      <line className="tick" x1="0" y1="7" x2="100" y2="7" />
      {Array.from({ length: n + 1 }, (_, i) => (
        <line key={i} className="tick" x1={(i / n) * 100} x2={(i / n) * 100} y1="0" y2="17" />
      ))}
      {Array.from({ length: n }, (_, i) => (
        <line
          key={`m${i}`}
          className="tick"
          x1={((i + 0.5) / n) * 100}
          x2={((i + 0.5) / n) * 100}
          y1="7"
          y2="12"
        />
      ))}
    </svg>
  );
}
