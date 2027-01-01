// Widget registry entries. Components load only when a page shows them.
import type { ComponentType } from 'react';
import type { DiagramEntry, WidgetProps } from '../types';

type Module = 'rag' | 'agents' | 'golden';

const load = (module: Module, name: string) => async () => {
  const found =
    module === 'rag'
      ? await import('./rag')
      : module === 'agents'
        ? await import('./agents')
        : await import('./golden');
  return { default: (found as unknown as Record<string, ComponentType<WidgetProps>>)[name]! };
};

const widget = (
  module: Module,
  name: string,
  title: string,
  description: string,
  text: string[],
): DiagramEntry => ({ kind: 'widget', title, description, text, load: load(module, name) });

export const widgets: Record<string, DiagramEntry> = {
  'rag-chunker': widget(
    'rag',
    'Chunker',
    'Chunk size and overlap',
    'A sample dispute policy split into fixed-size chunks.',
    [
      'Chunk size sets how many words each chunk holds; overlap repeats words between neighbours.',
      'Small chunks retrieve precisely but can cut a rule away from its condition.',
      'Large chunks keep context but dilute the embedding.',
      'Overlap raises the number of tokens embedded.',
    ],
  ),
  'rag-hnsw': widget(
    'rag',
    'Hnsw',
    'HNSW layers',
    'Greedy search from a sparse top layer down to the full bottom layer.',
    [
      'The search starts at an entry point in the top layer, which has very few nodes.',
      'At each layer it moves to whichever neighbour is closest to the query until none is closer.',
      'It then drops one layer and continues from the same node.',
      'The bottom layer holds every vector and gives the result.',
    ],
  ),
  'rag-rrf': widget(
    'rag',
    'Rrf',
    'Reciprocal Rank Fusion',
    'Two ranked lists fused by summing 1 / (k + rank).',
    [
      'Only ranks are used, so dense and keyword scores need no calibration.',
      'A large k (60 by default) rewards documents that appear in both lists.',
      'A small k rewards a document that tops one list.',
    ],
  ),
  'rag-precision-recall': widget(
    'rag',
    'PrecisionRecall',
    'Precision and recall at k',
    'Choose what the retriever returns and read both measures.',
    [
      'Precision@k is the share of the top k results that are relevant.',
      'Recall@k is the share of all relevant documents found in the top k.',
      'Returning more usually raises recall and lowers precision.',
    ],
  ),
  'rag-cost-funnel': widget(
    'rag',
    'CostFunnel',
    'Cost funnel',
    'How cache hits and model routing change cost per 1,000 queries.',
    [
      'Cache hits never reach a model.',
      'Of the misses, a router sends a share to a small model and the rest to a large one.',
      'Cost is the calls to each model times its price.',
    ],
  ),
  'ma-patterns': widget(
    'agents',
    'Patterns',
    'Orchestration patterns',
    'Seven patterns with their message flow, call count and sequential hops.',
    [
      'Supervisor: one delegates and collects.',
      'Hierarchical: supervisors of supervisors.',
      'Sequential: a fixed pipeline.',
      'Parallel: split, run, merge.',
      'Router: classify, send to one.',
      'Swarm: peers hand control on.',
      'Debate: propose and critique.',
    ],
  ),
  'ma-compounding': widget(
    'agents',
    'Compounding',
    'Error compounding',
    'End-to-end success is p raised to the power n.',
    [
      'With p of 95% and 10 steps, end-to-end success is about 59.9%.',
      'Raising per-step reliability or cutting steps both help.',
    ],
  ),
  'ma-trifecta': widget(
    'agents',
    'Trifecta',
    'Lethal trifecta',
    'Three capabilities that together allow data theft by injected text.',
    [
      'Access to private data.',
      'Exposure to untrusted content.',
      'A way to send data out or change state.',
      'The Rule of Two: allow at most two without human approval.',
    ],
  ),
  'ma-pass-k': widget(
    'agents',
    'PassK',
    'pass@k and pass^k',
    'At-least-one success against every-time success over k trials.',
    ['pass@k = 1 − (1 − p)^k and rises with k.', 'pass^k = p^k and falls with k.'],
  ),
  'ma-waterfall': widget(
    'agents',
    'Waterfall',
    'Trace waterfall',
    'Spans of one multi-agent run, with a repeated pair that marks a loop.',
    [
      'Each bar is one agent action placed in time.',
      'The same agent doing the same action three times is flagged as a loop.',
      'A step limit ends the run and should hand it to a person.',
    ],
  ),
  'ma-tokens': widget(
    'agents',
    'Tokens',
    'Token multiplication',
    'Agents times rounds times context gives tokens and cost per task.',
    [
      'Every agent turn resends its context.',
      'Doubling agents or rounds doubles the calls.',
      'A per-task budget should stop the run when exceeded.',
    ],
  ),
  'gd-kappa': widget(
    'golden',
    'Kappa',
    'Cohen’s kappa',
    'Agreement between two labellers, corrected for chance.',
    [
      'Observed agreement is the share of cases with the same label.',
      'Expected agreement is what their individual rates would give by chance.',
      'With a rare class, observed agreement can be high while kappa is low.',
    ],
  ),
  'gd-margin': widget(
    'golden',
    'Margin',
    'Margin of error',
    'How the margin of error falls as cases are added.',
    ['The margin is z times the square root of p(1−p)/n.', 'Quadrupling n halves the margin.'],
  ),
  'gd-zscore': widget('golden', 'ZScore', 'z-scores', 'The bell curve area covered by a z-score.', [
    '1.96 covers 95% two-sided.',
    '1.645 covers 95% one-sided, or 90% two-sided.',
    '2.576 covers 99% two-sided.',
  ]),
  'gd-wilson': widget(
    'golden',
    'Wilson',
    'Wilson lower bound',
    'The lowest pass rate still plausible given the sample.',
    [
      '130 of 139 is 93.5%, with a 95% lower bound of about 88.2%.',
      'That fails a 90% floor although the point estimate clears it.',
    ],
  ),
  'gd-noninferiority': widget(
    'golden',
    'NonInferiority',
    'Paired non-inferiority',
    'Old and new system compared case by case.',
    [
      'b counts regressions and c counts fixes.',
      'The gate passes when the lower bound of the change is above minus the margin.',
      'With n = 556, b = 12, c = 20 the lower bound is about −0.23 points: pass at a 1-point margin.',
    ],
  ),
  'gd-psi': widget(
    'golden',
    'Psi',
    'Population Stability Index',
    'How far today’s payment mix is from the baseline.',
    [
      'Each bin contributes (actual − expected) × ln(actual / expected).',
      'The worked shift gives about 0.208, a moderate change.',
    ],
  ),
  'gd-tenant-sample': widget(
    'golden',
    'TenantSample',
    'Per-tenant sample size',
    'Cases needed per tenant for a chosen margin.',
    [
      'At p = 0.90: 35 cases for ±10 points, 139 for ±5.',
      'For 20 tenants that is 700 or 2,780 cases.',
    ],
  ),
  'gd-kanon': widget(
    'golden',
    'KAnon',
    'k-anonymity',
    'Generalise quasi-identifiers until every record shares its values with others.',
    [
      'k is the size of the smallest group.',
      'Banding ages and truncating postcodes raises k and loses detail.',
    ],
  ),
  'gd-erasure': widget(
    'golden',
    'Erasure',
    'Erasure time budget',
    'Days to locate, purge, handle derived copies and verify, against a deadline.',
    ['3 + 2 + 5 + 4 = 14 days, leaving 16 of a 30-day limit.'],
  ),
};
