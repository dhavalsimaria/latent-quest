/** A drawing rank: a roman numeral on a title-block plate. */
export function RankPlate({ numeral, name }: { numeral: string; name: string }) {
  return (
    <svg
      className="rank"
      viewBox="0 0 64 64"
      width="56"
      height="56"
      role="img"
      aria-label={`Rank ${numeral}, ${name}`}
    >
      <rect x="2" y="2" width="60" height="60" strokeWidth="2" />
      <rect x="7" y="7" width="50" height="50" strokeWidth="0.75" />
      <path d="M2 2 L7 7 M62 2 L57 7 M2 62 L7 57 M62 62 L57 57" strokeWidth="0.75" />
      <text x="32" y="41" textAnchor="middle" fontSize="24">
        {numeral}
      </text>
    </svg>
  );
}
