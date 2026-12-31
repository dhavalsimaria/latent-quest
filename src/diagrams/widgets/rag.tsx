import { scaleLinear } from 'd3-scale';
import { useState } from 'react';
import { costPerThousand } from '../../lib/formulae/agents';
import { chunkWords, precisionAtK, recallAtK, rrf } from '../../lib/formulae/retrieval';
import { record } from '../../lib/progress/store';
import type { WidgetProps } from '../types';
import { Frame, pct, Slider, Stat, Toggle, tracked, Verdict } from './ui';

const POLICY =
  'Chargebacks. A cardholder may dispute a card payment through the issuing bank. The merchant is notified on the dashboard and by email. The merchant must respond within seven calendar days of the notice. Evidence may include the invoice, proof of delivery and the customer conversation. If the merchant does not respond in time the dispute is closed in favour of the cardholder. Refunds issued before the notice must be referenced by their refund identifier. Exceptions. Disputes on recurring mandates follow the mandate rules instead. International cards follow the network timetable, which may be shorter.'.split(
    ' ',
  );

export function Chunker({ onInput, onPreset }: WidgetProps) {
  const [size, setSize] = useState(30);
  const [overlap, setOverlap] = useState(5);
  const [focus, setFocus] = useState(0);
  const chunks = chunkWords(POLICY.length, size, Math.min(overlap, size - 1));
  const i = Math.min(focus, chunks.length - 1);
  const [a, b] = chunks[i]!;
  // Roughly 4 tokens for every 3 English words; real counts depend on the tokeniser.
  const tokens = (n: number) => Math.round((n * 4) / 3);
  return (
    <Frame
      title="Chunker · a sample dispute policy"
      onPreset={onPreset}
      presets={[
        ['Sentence-sized', [15, 0]],
        ['Balanced', [30, 5]],
        ['Page-sized', [90, 10]],
      ]}
      apply={([s, o]) => {
        setSize(s!);
        setOverlap(o!);
        setFocus(0);
      }}
      controls={
        <>
          <Slider
            label="Chunk size (words)"
            value={size}
            min={8}
            max={100}
            onChange={tracked(onInput, 'size', setSize)}
          />
          <Slider
            label="Overlap (words)"
            value={overlap}
            min={0}
            max={20}
            onChange={tracked(onInput, 'overlap', setOverlap)}
          />
          <Slider
            label="Inspect chunk"
            value={i + 1}
            min={1}
            max={chunks.length}
            onChange={(v) => setFocus(v - 1)}
          />
          <Stat label="Chunks" value={String(chunks.length)} />
          <Stat
            label="Tokens embedded (approx.)"
            value={String(chunks.reduce((n, [s, e]) => n + tokens(e - s), 0))}
          />
        </>
      }
      note={
        <p>
          Highlighted: chunk {i + 1}, about {tokens(b - a)} tokens. Underlined words are shared with
          a neighbour. Token counts are estimated at 4 tokens per 3 words.
        </p>
      }
    >
      <p className="passage">
        {POLICY.map((w, n) => {
          const shared = chunks.filter(([s, e]) => n >= s && n < e).length > 1;
          return (
            <span key={n} data-in={n >= a && n < b} data-shared={shared}>
              {w}{' '}
            </span>
          );
        })}
      </p>
    </Frame>
  );
}

// Three layers of a small HNSW graph. Upper layers are sparse, the bottom layer holds everything.
const PTS: [number, number][] = [
  [40, 40],
  [110, 30],
  [190, 55],
  [270, 35],
  [350, 50],
  [60, 100],
  [150, 95],
  [235, 110],
  [320, 105],
  [380, 90],
  [90, 145],
  [200, 150],
];
const LAYERS: { nodes: number[]; edges: [number, number][] }[] = [
  {
    nodes: [0, 7, 4],
    edges: [
      [0, 7],
      [7, 4],
      [0, 4],
    ],
  },
  {
    nodes: [0, 2, 4, 6, 7, 9, 11],
    edges: [
      [0, 6],
      [6, 7],
      [7, 2],
      [2, 4],
      [4, 9],
      [7, 9],
      [6, 11],
      [11, 7],
      [0, 2],
    ],
  },
  {
    nodes: PTS.map((_, i) => i),
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [0, 5],
      [1, 6],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 9],
      [4, 9],
      [3, 8],
      [5, 10],
      [10, 6],
      [10, 11],
      [11, 7],
      [2, 7],
      [2, 6],
    ],
  },
];

function search(query: [number, number]) {
  const dist = (n: number) => Math.hypot(PTS[n]![0] - query[0], PTS[n]![1] - query[1]);
  let at = 0;
  const trail: { layer: number; node: number; why: string }[] = [
    { layer: 0, node: 0, why: 'Start at the entry point in the top layer.' },
  ];
  LAYERS.forEach((layer, l) => {
    if (l > 0)
      trail.push({ layer: l, node: at, why: `Drop to layer ${2 - l} and keep the same node.` });
    for (;;) {
      const near = layer.edges.flatMap(([a, b]) => (a === at ? [b] : b === at ? [a] : []));
      const best = near.sort((a, b) => dist(a) - dist(b))[0];
      if (best === undefined || dist(best) >= dist(at)) break;
      at = best;
      trail.push({ layer: l, node: at, why: 'Move to the neighbour closest to the query.' });
    }
  });
  trail.push({
    layer: 2,
    node: at,
    why: 'No neighbour is closer: return this region as the result.',
  });
  return trail;
}

export function Hnsw({ onInput, onPreset }: WidgetProps) {
  const [q, setQ] = useState<[number, number]>([330, 100]);
  const [step, setStep] = useState(0);
  const trail = search(q);
  const now = trail[Math.min(step, trail.length - 1)]!;
  return (
    <Frame
      title="HNSW greedy search"
      onPreset={onPreset}
      presets={[
        ['Query on the right', [330, 100]],
        ['Query bottom left', [80, 150]],
        ['Query in the middle', [200, 70]],
      ]}
      apply={(v) => {
        setQ(v as [number, number]);
        setStep(0);
      }}
      controls={
        <>
          <Slider
            label="Search step"
            value={Math.min(step, trail.length - 1) + 1}
            min={1}
            max={trail.length}
            onChange={tracked(onInput, 'step', (v: number) => setStep(v - 1))}
          />
          <Slider
            label="Query, left to right"
            value={q[0]}
            min={20}
            max={400}
            step={10}
            onChange={tracked(onInput, 'x', (v: number) => {
              setQ([v, q[1]]);
              setStep(0);
            })}
          />
          <Slider
            label="Query, top to bottom"
            value={q[1]}
            min={20}
            max={160}
            step={10}
            onChange={tracked(onInput, 'y', (v: number) => {
              setQ([q[0], v]);
              setStep(0);
            })}
          />
        </>
      }
      note={
        <p role="status">
          Layer {2 - now.layer}, node {now.node + 1}. {now.why}
        </p>
      }
    >
      {LAYERS.map((layer, l) => (
        <svg
          key={l}
          className="chart"
          viewBox="0 0 420 180"
          role="img"
          aria-label={`Layer ${2 - l}, ${layer.nodes.length} nodes${now.layer === l ? ', search is here' : ''}`}
        >
          <text x="8" y="14">{`layer ${2 - l}${now.layer === l ? ' · searching' : ''}`}</text>
          {layer.edges.map(([a, b]) => (
            <line
              key={`${a}-${b}`}
              className="axis"
              x1={PTS[a]![0]}
              y1={PTS[a]![1]}
              x2={PTS[b]![0]}
              y2={PTS[b]![1]}
            />
          ))}
          {layer.nodes.map((n) => (
            <g key={n}>
              <circle
                className={now.layer === l && now.node === n ? 'hot' : 'bar-a'}
                cx={PTS[n]![0]}
                cy={PTS[n]![1]}
                r={now.layer === l && now.node === n ? 9 : 5}
              />
              <text x={PTS[n]![0] + 9} y={PTS[n]![1] + 4}>
                {n + 1}
              </text>
            </g>
          ))}
          <path
            className="mark"
            fill="none"
            d={`M${q[0] - 6} ${q[1] - 6}l12 12M${q[0] + 6} ${q[1] - 6}l-12 12`}
          />
        </svg>
      ))}
    </Frame>
  );
}

const DENSE = [
  'Fee code FX-402',
  'Refund timelines',
  'Cross-border fees',
  'Card disputes',
  'Settlement cycle',
];
const SPARSE = [
  'Settlement cycle',
  'Cross-border fees',
  'Refund timelines',
  'Card disputes',
  'Fee code FX-402',
];
const TARGET = 'Fee code FX-402';

export function Rrf({ onInput, onPreset }: WidgetProps) {
  const [k, setK] = useState(60);
  const [dense, setDense] = useState(true);
  const [sparse, setSparse] = useState(true);
  const [denseRank, setDenseRank] = useState(1);
  const [sparseRank, setSparseRank] = useState(5);
  const place = (list: string[], rank: number) => {
    const rest = list.filter((d) => d !== TARGET);
    rest.splice(rank - 1, 0, TARGET);
    return rest;
  };
  const lists = [dense ? place(DENSE, denseRank) : [], sparse ? place(SPARSE, sparseRank) : []];
  const result = rrf(lists, k);
  const hit = dense && sparse && result[0]?.doc === TARGET;
  const x = scaleLinear([0, result[0]?.score ?? 1], [0, 200]);
  const after = (name: string, change: () => void) => {
    onInput(name);
    change();
  };
  return (
    <Frame
      title="Reciprocal Rank Fusion · score = Σ 1 / (k + rank)"
      onPreset={onPreset}
      presets={[
        ['k = 60 (default)', 60],
        ['k = 10', 10],
        ['k = 1', 1],
      ]}
      apply={setK}
      controls={
        <>
          <Slider
            label="k"
            value={k}
            min={1}
            max={100}
            onChange={(v) => {
              after('k', () => setK(v));
              if (
                dense &&
                sparse &&
                rrf([place(DENSE, denseRank), place(SPARSE, sparseRank)], v)[0]?.doc === TARGET &&
                v < 60
              )
                record('feat:rrf-fusion');
            }}
          />
          <Slider
            label="FX-402 rank in dense list"
            value={denseRank}
            min={1}
            max={5}
            onChange={(v) => after('dense', () => setDenseRank(v))}
          />
          <Slider
            label="FX-402 rank in keyword list"
            value={sparseRank}
            min={1}
            max={5}
            onChange={(v) => after('sparse', () => setSparseRank(v))}
          />
          <Toggle
            label="Use dense list"
            checked={dense}
            onChange={(v) => after('use-dense', () => setDense(v))}
          />
          <Toggle
            label="Use keyword list"
            checked={sparse}
            onChange={(v) => after('use-sparse', () => setSparse(v))}
          />
        </>
      }
      note={
        <>
          <p>Target: with both lists on, move k below 60 and put “{TARGET}” first.</p>
          <Verdict ok={hit && k < 60} yes="target ranking hit" no="target not yet hit" />
        </>
      }
    >
      <svg
        className="chart"
        viewBox="0 0 420 170"
        role="img"
        aria-label={`Fused ranking: ${result.map((r) => r.doc).join(', ')}`}
      >
        {result.map((r, i) => (
          <g key={r.doc}>
            <text x="6" y={24 + i * 30}>{`${i + 1}. ${r.doc}`}</text>
            <rect
              className={r.doc === TARGET ? 'hot' : 'bar-a'}
              x="150"
              y={12 + i * 30}
              height="16"
              width={x(r.score)}
            />
            <text x={156 + x(r.score)} y={24 + i * 30}>
              {r.score.toFixed(4)}
            </text>
          </g>
        ))}
      </svg>
    </Frame>
  );
}

const DOCS = [
  ['Dispute window, 2026 rules', true],
  ['Old dispute window, 2023', false],
  ['Evidence checklist', true],
  ['Holiday calendar', false],
  ['Network timetable', true],
  ['Marketing brochure', false],
  ['Recurring mandate exceptions', true],
  ['Office seating plan', false],
] as const;

export function PrecisionRecall({ onInput, onPreset }: WidgetProps) {
  const [picked, setPicked] = useState<number[]>([0, 1, 2]);
  const [k, setK] = useState(5);
  const flags = picked.map((i) => DOCS[i]![1]);
  const total = DOCS.filter((d) => d[1]).length;
  const p = precisionAtK(flags, k);
  const r = recallAtK(flags, k, total);
  return (
    <Frame
      title="Precision@k and recall@k · question: how long to answer a dispute?"
      onPreset={onPreset}
      presets={[
        ['Cautious retriever', [0, 2]],
        ['Noisy retriever', [1, 3, 0, 5, 2]],
        ['Return everything', [0, 1, 2, 3, 4, 5, 6, 7]],
      ]}
      apply={(v) => {
        setPicked(v as number[]);
        setK(Math.min(8, (v as number[]).length));
      }}
      controls={
        <>
          <Slider label="k" value={k} min={1} max={8} onChange={tracked(onInput, 'k', setK)} />
          <Stat label="Precision@k" value={pct(p, 0)} />
          <Stat label="Recall@k" value={pct(r, 0)} />
          <p>{total} documents are relevant.</p>
        </>
      }
      note={
        <p>
          Click documents to retrieve them, in order. The number is the rank; only the first k
          count.
        </p>
      }
    >
      <ul className="doc-grid">
        {DOCS.map(([name, rel], i) => {
          const rank = picked.indexOf(i) + 1;
          return (
            <li key={name}>
              <button
                type="button"
                className="chip"
                aria-pressed={rank > 0}
                onClick={() => {
                  onInput('pick');
                  setPicked(rank ? picked.filter((x) => x !== i) : [...picked, i]);
                }}
              >
                <span className="mono">
                  {rank ? (rank <= k ? `#${rank} ` : `#${rank} (beyond k) `) : ''}
                </span>
                {name} <span className="label">{rel ? 'relevant' : 'not relevant'}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Frame>
  );
}

export function CostFunnel({ onInput, onPreset }: WidgetProps) {
  const [hit, setHit] = useState(30);
  const [small, setSmall] = useState(60);
  const [smallCost, setSmallCost] = useState(1);
  const [largeCost, setLargeCost] = useState(10);
  const r = costPerThousand({
    hitRate: hit / 100,
    smallShare: small / 100,
    smallCost: smallCost / 1000,
    largeCost: largeCost / 1000,
  });
  const base = largeCost;
  const bar = scaleLinear([0, 1000], [0, 300]);
  const rows: [string, number][] = [
    ['Queries in', 1000],
    ['Cache misses', r.misses],
    ['To small model', r.small],
    ['To large model', r.large],
  ];
  return (
    <Frame
      title="Cost funnel · per 1,000 queries"
      onPreset={onPreset}
      presets={[
        ['No cache, no router', [0, 0]],
        ['Modest', [30, 60]],
        ['Aggressive', [55, 85]],
      ]}
      apply={([h, s]) => {
        setHit(h!);
        setSmall(s!);
      }}
      controls={
        <>
          <Slider
            label="Cache hit rate (%)"
            value={hit}
            min={0}
            max={90}
            onChange={tracked(onInput, 'hit', setHit)}
          />
          <Slider
            label="Misses sent to small model (%)"
            value={small}
            min={0}
            max={100}
            onChange={tracked(onInput, 'route', setSmall)}
          />
          <Slider
            label="Small model, cost per 1,000 calls"
            value={smallCost}
            min={0.5}
            max={5}
            step={0.5}
            onChange={tracked(onInput, 'small-cost', setSmallCost)}
          />
          <Slider
            label="Large model, cost per 1,000 calls"
            value={largeCost}
            min={5}
            max={40}
            onChange={tracked(onInput, 'large-cost', setLargeCost)}
          />
        </>
      }
      note={
        <p>
          Currency units are yours; the prices are placeholders, not any provider’s. The cache
          itself and quality loss from routing are not priced here.
        </p>
      }
    >
      <svg
        className="chart"
        viewBox="0 0 420 150"
        role="img"
        aria-label={rows.map(([n, v]) => `${n} ${Math.round(v)}`).join(', ')}
      >
        {rows.map(([name, v], i) => (
          <g key={name}>
            <text x="6" y={26 + i * 34}>
              {name}
            </text>
            <rect
              className={i === 3 ? 'hot' : 'bar-a'}
              x="115"
              y={12 + i * 34}
              height="20"
              width={bar(v) * 0.85}
            />
            <text x={121 + bar(v) * 0.85} y={26 + i * 34}>
              {Math.round(v)}
            </text>
          </g>
        ))}
      </svg>
      <div className="stats">
        <Stat label="Model cost per 1,000 queries" value={r.total.toFixed(2)} />
        <Stat label="Saving against all-large" value={pct(1 - r.total / base, 0)} />
      </div>
    </Frame>
  );
}
