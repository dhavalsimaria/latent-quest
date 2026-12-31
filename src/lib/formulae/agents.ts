/** End-to-end success of n independent steps that each succeed with probability p. */
export const errorCompounding = (p: number, n: number) => p ** n;
/** All k independent trials succeed. */
export const passPowK = (p: number, k: number) => p ** k;
/** At least one of k independent trials succeeds. */
export const passAtK = (p: number, k: number) => 1 - (1 - p) ** k;

export function costPerThousand(i: {
  hitRate: number;
  smallShare: number;
  smallCost: number;
  largeCost: number;
}) {
  const misses = 1000 * (1 - i.hitRate);
  const small = misses * i.smallShare;
  const large = misses - small;
  return { misses, small, large, total: small * i.smallCost + large * i.largeCost };
}

/** Prices are per million tokens. */
export function tokenMultiplication(i: {
  agents: number;
  rounds: number;
  context: number;
  output: number;
  inPrice: number;
  outPrice: number;
}) {
  const calls = i.agents * i.rounds;
  return {
    calls,
    tokens: calls * (i.context + i.output),
    cost: (calls * (i.context * i.inPrice + i.output * i.outPrice)) / 1_000_000,
  };
}
