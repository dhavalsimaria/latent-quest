import { describe, expect, it } from 'vitest';
import {
  costPerThousand,
  errorCompounding,
  passAtK,
  passPowK,
  tokenMultiplication,
} from '../../src/lib/formulae/agents';
import {
  chunkWords,
  kAnonymity,
  precisionAtK,
  recallAtK,
  rrf,
} from '../../src/lib/formulae/retrieval';
import {
  cohensKappa,
  erasureBudget,
  marginOfError,
  nonInferiority,
  perTenantSample,
  psi,
  wilsonLower,
  Z,
} from '../../src/lib/formulae/stats';

const round = (x: number, d = 2) => Number(x.toFixed(d));

describe('BRIEF 5 worked examples', () => {
  it('Wilson lower bound: 130/139 is 93.5% with a lower bound near 88.2%', () => {
    expect(round((130 / 139) * 100, 1)).toBe(93.5);
    expect(round(wilsonLower(130, 139, Z.one95) * 100, 1)).not.toBeNaN();
    expect(round(wilsonLower(130, 139) * 100, 1)).toBe(88.2);
    expect(wilsonLower(130, 139)).toBeLessThan(0.9);
  });
  it('paired non-inferiority passes at b=12, c=20', () => {
    const r = nonInferiority(556, 12, 20, 0.01);
    expect(round(r.delta * 100)).toBe(1.44);
    expect(round(r.se * 100)).toBe(1.02);
    expect(round(r.lower * 100)).toBe(-0.23);
    expect(r.pass).toBe(true);
  });
  it('paired non-inferiority fails at b=25, c=15', () => {
    const r = nonInferiority(556, 25, 15, 0.01);
    expect(round(r.delta * 100)).toBe(-1.8);
    expect(round(r.lower * 100)).toBe(-3.67);
    expect(r.pass).toBe(false);
  });
  it('PSI of the payment mix is about 0.208, moderate', () => {
    const r = psi([40, 30, 20, 10], [25, 30, 20, 25]);
    expect(r.parts.map((x) => round(x, 4))).toEqual([0.0705, 0, 0, 0.1374]);
    expect(round(r.total, 3)).toBe(0.208);
    expect(r.band).toBe('moderate');
  });
  it('per-tenant sample size', () => {
    expect(perTenantSample(Z.two95, 0.9, 0.1)).toBe(35);
    expect(perTenantSample(Z.two95, 0.9, 0.05)).toBe(139);
    expect(20 * perTenantSample(Z.two95, 0.9, 0.1)).toBe(700);
    expect(20 * perTenantSample(Z.two95, 0.9, 0.05)).toBe(2780);
  });
  it('erasure budget', () =>
    expect(erasureBudget([3, 2, 5, 4], 30)).toEqual({ total: 14, buffer: 16 }));
  it('z-scores', () =>
    expect(Z).toEqual({ two90: 1.645, two95: 1.96, one95: 1.645, two99: 2.576 }));
  it('error compounding 0.95^10', () => expect(round(errorCompounding(0.95, 10), 3)).toBe(0.599));
  it('pass^k and pass@k', () => {
    expect(round(passPowK(0.8, 3), 3)).toBe(0.512);
    expect(round(passAtK(0.8, 3), 3)).toBe(0.992);
  });
  it('RRF uses k = 60 by default', () => {
    const r = rrf([
      ['a', 'b'],
      ['b', 'c'],
    ]);
    expect(r[0]!.doc).toBe('b');
    expect(r[0]!.score).toBeCloseTo(1 / 62 + 1 / 61, 10);
  });
});

describe('other widget logic and limits', () => {
  it('margin of error shrinks with n', () => {
    expect(round(marginOfError(1.96, 0.9, 139), 3)).toBe(0.05);
    expect(marginOfError(1.96, 0.9, 0)).toBe(1);
  });
  it('kappa', () => {
    // both pass 40, A only 5, B only 10, both fail 45
    const r = cohensKappa(40, 5, 10, 45);
    expect(round(r.observed)).toBe(0.85);
    expect(round(r.expected)).toBe(0.5);
    expect(round(r.kappa)).toBe(0.7);
    expect(cohensKappa(0, 0, 0, 0).kappa).toBe(0);
    expect(cohensKappa(10, 0, 0, 0).kappa).toBe(0);
  });
  it('precision and recall', () => {
    expect(precisionAtK([true, false, true, false], 3)).toBeCloseTo(2 / 3);
    expect(recallAtK([true, false, true, false], 3, 4)).toBe(0.5);
    expect(recallAtK([], 3, 0)).toBe(0);
  });
  it('chunking covers every word with the asked overlap', () => {
    const words = Array.from({ length: 25 }, (_, i) => `w${i}`);
    const chunks = chunkWords(words.length, 10, 3);
    expect(chunks).toEqual([
      [0, 10],
      [7, 17],
      [14, 24],
      [21, 25],
    ]);
    expect(chunkWords(5, 10, 3)).toEqual([[0, 5]]);
    expect(chunkWords(20, 5, 9).length).toBeLessThanOrEqual(20);
  });
  it('k-anonymity is the smallest group', () => {
    expect(kAnonymity(['a', 'a', 'b', 'b', 'b'])).toBe(2);
    expect(kAnonymity([])).toBe(0);
  });
  it('cost per thousand queries', () => {
    const r = costPerThousand({ hitRate: 0.3, smallShare: 0.6, smallCost: 0.001, largeCost: 0.01 });
    expect(round(r.total)).toBe(3.22);
    expect(costPerThousand({ hitRate: 1, smallShare: 0, smallCost: 1, largeCost: 1 }).total).toBe(
      0,
    );
  });
  it('token multiplication', () => {
    const r = tokenMultiplication({
      agents: 4,
      rounds: 3,
      context: 5000,
      output: 500,
      inPrice: 3,
      outPrice: 15,
    });
    expect(r.tokens).toBe(66_000);
    expect(round(r.cost, 3)).toBe(0.27);
  });
});
