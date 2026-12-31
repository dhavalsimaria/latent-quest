// Pure statistics for the golden dataset widgets. Worked examples in BRIEF section 5.
export const Z = { two90: 1.645, two95: 1.96, one95: 1.645, two99: 2.576 } as const;

/** Wilson score interval, lower end. */
export function wilsonLower(correct: number, n: number, z: number = Z.two95): number {
  if (n <= 0) return 0;
  const p = correct / n;
  const z2 = z * z;
  const margin = z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n));
  return Math.max(0, (p + z2 / (2 * n) - margin) / (1 + z2 / n));
}

/** Paired comparison on the same n cases: b regressions, c fixes, one-sided lower bound. */
export function nonInferiority(
  n: number,
  b: number,
  c: number,
  margin: number,
  z: number = Z.one95,
) {
  if (n <= 0) return { delta: 0, se: 0, lower: 0, pass: false };
  const delta = (c - b) / n;
  const se = Math.sqrt(Math.max(0, b + c - (c - b) ** 2 / n)) / n;
  const lower = delta - z * se;
  return { delta, se, lower, pass: lower > -margin };
}

/** Population Stability Index over matching bins. Inputs are counts or percentages. */
export function psi(expected: number[], actual: number[]) {
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0) || 1;
  const te = sum(expected);
  const ta = sum(actual);
  // A small floor keeps an empty bin finite.
  const parts = expected.map((e, i) => {
    const pe = Math.max(e / te, 0.0001);
    const pa = Math.max((actual[i] ?? 0) / ta, 0.0001);
    return (pa - pe) * Math.log(pa / pe);
  });
  const total = parts.reduce((a, b) => a + b, 0);
  const band = total < 0.1 ? 'stable' : total <= 0.25 ? 'moderate' : 'major';
  return { parts, total, band };
}

export function marginOfError(z: number, p: number, n: number): number {
  return n <= 0 ? 1 : Math.min(1, z * Math.sqrt((p * (1 - p)) / n));
}

export function perTenantSample(z: number, p: number, e: number): number {
  return e <= 0 ? Infinity : Math.ceil((z * z * p * (1 - p)) / (e * e) - 1e-9);
}

/** Cohen's kappa from a 2×2 table of two labellers. */
export function cohensKappa(both: number, aOnly: number, bOnly: number, neither: number) {
  const n = both + aOnly + bOnly + neither;
  if (n === 0) return { observed: 0, expected: 0, kappa: 0 };
  const observed = (both + neither) / n;
  const pa = (both + aOnly) / n;
  const pb = (both + bOnly) / n;
  const expected = pa * pb + (1 - pa) * (1 - pb);
  const kappa = expected >= 1 ? 0 : (observed - expected) / (1 - expected);
  return { observed, expected, kappa };
}

export function erasureBudget(stages: number[], limit: number) {
  const total = stages.reduce((a, b) => a + b, 0);
  return { total, buffer: limit - total };
}

/** Share of a standard normal within ±z (Abramowitz and Stegun 7.1.26). */
export function coverage(z: number): number {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const poly =
    t *
    (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  return 1 - poly * Math.exp(-x * x);
}
