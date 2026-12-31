import { scaleLinear } from 'd3-scale';
import { line } from 'd3-shape';
import { useState } from 'react';
import {
  errorCompounding,
  passAtK,
  passPowK,
  tokenMultiplication,
} from '../../lib/formulae/agents';
import type { WidgetProps } from '../types';
import { Frame, pct, Slider, Stat, Toggle, tracked, Verdict } from './ui';

const PATTERNS = {
  supervisor: {
    label: 'Supervisor',
    calls: (w: number) => 2 + w,
    hops: (w: number) => 2 + w,
    note: 'One agent delegates and collects. Easy to trace; the supervisor is a bottleneck.',
  },
  hierarchical: {
    label: 'Hierarchical',
    calls: (w: number) => 4 + w * 2,
    hops: (w: number) => 4 + w,
    note: 'Supervisors of supervisors. Scales the org chart and the latency.',
  },
  sequential: {
    label: 'Sequential',
    calls: (w: number) => w,
    hops: (w: number) => w,
    note: 'A fixed pipeline. Predictable, and each stage inherits the last one’s errors.',
  },
  parallel: {
    label: 'Parallel fan-out',
    calls: (w: number) => w + 2,
    hops: () => 3,
    note: 'Split, run at once, merge. Fast when the parts are independent.',
  },
  router: {
    label: 'Router',
    calls: () => 2,
    hops: () => 2,
    note: 'Classify once, send to one specialist. The cheapest pattern.',
  },
  swarm: {
    label: 'Swarm / handoff',
    calls: (w: number) => w + 1,
    hops: (w: number) => w + 1,
    note: 'Peers pass control. Flexible; needs a hop limit or it can ping-pong.',
  },
  debate: {
    label: 'Debate / critic',
    calls: (w: number) => w * 3,
    hops: () => 5,
    note: 'Agents propose and critique. Spends tokens to buy a second look.',
  },
} as const;
type Pattern = keyof typeof PATTERNS;

/** Node positions and the ordered messages of one run. */
function shape(p: Pattern, w: number) {
  const row = (n: number, y: number) =>
    Array.from({ length: n }, (_, i): [number, number] => [(420 / (n + 1)) * (i + 1), y]);
  const workers = row(w, 140);
  const top: [number, number] = [210, 30];
  if (p === 'sequential' || p === 'swarm') {
    const nodes = row(w, 90);
    return { nodes, msgs: nodes.slice(1).map((_, i) => [i, i + 1]) };
  }
  const nodes: [number, number][] = [top, ...workers];
  if (p === 'router') return { nodes, msgs: [[0, 1]] };
  if (p === 'parallel' || p === 'debate') {
    const merge: [number, number] = [210, 215];
    const all = [...nodes, merge];
    const out = workers.map((_, i) => [0, i + 1]);
    const back = workers.map((_, i) => [i + 1, all.length - 1]);
    return {
      nodes: all,
      msgs:
        p === 'debate' ? [...out, ...back, ...back.map(([a, b]) => [b!, a!])] : [...out, ...back],
    };
  }
  if (p === 'hierarchical') {
    const mids = row(2, 100);
    const leaves = row(w, 195);
    const all = [top, ...mids, ...leaves];
    return { nodes: all, msgs: [[0, 1], [0, 2], ...leaves.map((_, i) => [1 + (i % 2), 3 + i])] };
  }
  return {
    nodes,
    msgs: workers.flatMap((_, i) => [
      [0, i + 1],
      [i + 1, 0],
    ]),
  };
}

export function Patterns({ onInput, onPreset }: WidgetProps) {
  const [p, setP] = useState<Pattern>('supervisor');
  const [w, setW] = useState(3);
  const [step, setStep] = useState(0);
  const { nodes, msgs } = shape(p, w);
  const at = Math.min(step, msgs.length);
  const def = PATTERNS[p];
  return (
    <Frame
      title="Pattern explorer"
      onPreset={onPreset}
      presets={(Object.keys(PATTERNS) as Pattern[]).map((k) => [PATTERNS[k].label, k])}
      apply={(v) => {
        setP(v as Pattern);
        setStep(0);
      }}
      controls={
        <>
          <Slider
            label="Worker agents"
            value={w}
            min={2}
            max={5}
            onChange={tracked(onInput, 'workers', (v: number) => {
              setW(v);
              setStep(0);
            })}
          />
          <Slider
            label="Messages sent"
            value={at}
            min={0}
            max={msgs.length}
            onChange={tracked(onInput, 'message', setStep)}
          />
          <Stat label="Model calls per task" value={String(def.calls(w))} />
          <Stat label="Sequential hops (latency)" value={String(def.hops(w))} />
        </>
      }
      note={
        <p role="status">
          <strong>{def.label}.</strong> {def.note}
        </p>
      }
    >
      <svg
        className="chart"
        viewBox="0 0 420 240"
        role="img"
        aria-label={`${def.label} with ${w} workers, message ${at} of ${msgs.length}`}
      >
        {msgs.map(([a, b], i) => (
          <line
            key={i}
            className={i === at - 1 ? 'mark' : 'axis'}
            strokeDasharray={i < at ? undefined : '3 4'}
            x1={nodes[a!]![0]}
            y1={nodes[a!]![1]}
            x2={nodes[b!]![0]}
            y2={nodes[b!]![1]}
          />
        ))}
        {nodes.map(([x, y], i) => (
          <g key={i}>
            <rect
              className={msgs[at - 1]?.[1] === i ? 'hot' : 'bar-b'}
              x={x - 26}
              y={y - 13}
              width="52"
              height="26"
            />
            <text x={x} y={y + 4} textAnchor="middle">{`A${i + 1}`}</text>
          </g>
        ))}
      </svg>
    </Frame>
  );
}

function Curve({
  series,
  xMax,
  xLabel,
  label,
  markX,
}: {
  series: [string, (x: number) => number][];
  xMax: number;
  xLabel: string;
  label: string;
  markX: number;
}) {
  const x = scaleLinear([1, Math.max(2, xMax)], [58, 405]);
  const y = scaleLinear([0, 1], [170, 12]);
  const xs = Array.from({ length: Math.max(2, xMax) }, (_, i) => i + 1);
  return (
    <svg className="chart" viewBox="0 0 420 205" role="img" aria-label={label}>
      {y.ticks(4).map((t) => (
        <g key={t}>
          <line className="axis" x1="58" x2="405" y1={y(t)} y2={y(t)} />
          <text x="52" y={y(t) + 4} textAnchor="end">
            {pct(t, 0)}
          </text>
        </g>
      ))}
      {series.map(([name, f], i) => (
        <path
          key={name}
          className={i ? 'line-b' : 'line-a'}
          d={
            line<number>()
              .x((v) => x(v))
              .y((v) => y(f(v)))(xs) ?? ''
          }
        />
      ))}
      <line className="mark" x1={x(markX)} x2={x(markX)} y1="12" y2="170" />
      <text x="58" y="188">
        1
      </text>
      <text x="405" y="188" textAnchor="end">
        {xs.length}
      </text>
      <text x="222" y="201" textAnchor="middle">
        {xLabel}
      </text>
    </svg>
  );
}

export function Compounding({ onInput, onPreset }: WidgetProps) {
  const [p, setP] = useState(95);
  const [n, setN] = useState(10);
  const end = errorCompounding(p / 100, n);
  return (
    <Frame
      title="Error compounding · pⁿ"
      onPreset={onPreset}
      presets={[
        ['95% over 10 steps', [95, 10]],
        ['99% over 10 steps', [99, 10]],
        ['90% over 20 steps', [90, 20]],
      ]}
      apply={([a, b]) => {
        setP(a!);
        setN(b!);
      }}
      controls={
        <>
          <Slider
            label="Success per step, p (%)"
            value={p}
            min={70}
            max={100}
            step={0.5}
            onChange={tracked(onInput, 'p', setP)}
          />
          <Slider
            label="Steps, n"
            value={n}
            min={1}
            max={30}
            onChange={tracked(onInput, 'n', setN)}
          />
          <Stat label="End-to-end success" value={pct(end)} />
        </>
      }
      note={<p>Assumes steps fail independently and nothing retries or checks in between.</p>}
    >
      <Curve
        series={[['success', (i) => errorCompounding(p / 100, i)]]}
        xMax={30}
        markX={n}
        xLabel="steps"
        label={`End-to-end success falls to ${pct(end)} after ${n} steps`}
      />
    </Frame>
  );
}

export function PassK({ onInput, onPreset }: WidgetProps) {
  const [p, setP] = useState(80);
  const [k, setK] = useState(3);
  const all = passPowK(p / 100, k);
  const any = passAtK(p / 100, k);
  return (
    <Frame
      title="pass@k against pass^k"
      onPreset={onPreset}
      presets={[
        ['Coding assistant, 3 tries', [60, 3]],
        ['Payment agent, 8 runs', [95, 8]],
        ['Coin flip', [50, 5]],
      ]}
      apply={([a, b]) => {
        setP(a!);
        setK(b!);
      }}
      controls={
        <>
          <Slider
            label="Single-trial success, p (%)"
            value={p}
            min={1}
            max={99}
            onChange={tracked(onInput, 'p', setP)}
          />
          <Slider
            label="Trials, k"
            value={k}
            min={1}
            max={10}
            onChange={tracked(onInput, 'k', setK)}
          />
          <Stat label="pass@k: at least one succeeds" value={pct(any)} />
          <Stat label="pass^k: every one succeeds" value={pct(all)} />
        </>
      }
      note={<p>Solid line: pass@k. Dashed line: pass^k. Trials are assumed independent.</p>}
    >
      <Curve
        series={[
          ['any', (i) => passAtK(p / 100, i)],
          ['all', (i) => passPowK(p / 100, i)],
        ]}
        xMax={10}
        markX={k}
        xLabel="k"
        label={`At k = ${k}, pass@k is ${pct(any)} and pass^k is ${pct(all)}`}
      />
    </Frame>
  );
}

export function Trifecta({ onInput, onPreset }: WidgetProps) {
  const [on, setOn] = useState<[boolean, boolean, boolean]>([true, true, false]);
  const set = (i: 0 | 1 | 2) => (v: boolean) => {
    onInput(`cap-${i}`);
    setOn(on.map((x, j) => (j === i ? v : x)) as typeof on);
  };
  const count = on.filter(Boolean).length;
  const circles = [
    [165, 90, 'private data', 110, 30],
    [255, 90, 'untrusted content', 312, 30],
    [210, 160, 'external sending', 210, 238],
  ] as const;
  return (
    <Frame
      title="The lethal trifecta"
      onPreset={onPreset}
      presets={[
        ['Email assistant', [true, true, true]],
        ['Media screening agent', [false, true, true]],
        ['Ledger analyst', [true, false, false]],
      ]}
      apply={(v) => setOn(v as typeof on)}
      controls={
        <>
          <Toggle label="Reads private data" checked={on[0]} onChange={set(0)} />
          <Toggle label="Reads untrusted content" checked={on[1]} onChange={set(1)} />
          <Toggle label="Can send data outside or change state" checked={on[2]} onChange={set(2)} />
        </>
      }
      note={
        <>
          <Verdict
            ok={count < 3}
            yes={count === 2 ? 'within the rule of two' : 'at most one capability'}
            no="lethal trifecta: exfiltration is possible"
          />
          <p>
            {count < 3
              ? 'One leg is missing, so injected text cannot both see secrets and send them out. Other harm may still be possible.'
              : 'Remove one leg, or require human approval on the sending step.'}
          </p>
        </>
      }
    >
      <svg
        className="chart"
        viewBox="0 0 420 265"
        role="img"
        aria-label={`${count} of 3 capabilities on`}
      >
        {circles.map(([cx, cy, name, tx, ty], i) => (
          <g key={name}>
            <circle className={on[i] ? 'area' : 'axis'} cx={cx} cy={cy} r="70" />
            <circle className="axis" cx={cx} cy={cy} r="70" />
            <text x={tx} y={ty} textAnchor="middle">
              {name}
              <tspan x={tx} dy="20">
                {on[i] ? 'on' : 'off'}
              </tspan>
            </text>
          </g>
        ))}
        {count === 3 && (
          <text x="210" y="118" textAnchor="middle">
            all three
          </text>
        )}
      </svg>
    </Frame>
  );
}

const TURN = [
  ['plan', 'Supervisor', 2, 3],
  ['search ledger', 'History agent', 4, 5],
  ['ask for more', 'Supervisor', 1, 2],
  ['search ledger', 'History agent', 4, 5],
] as const;

export function Waterfall({ onInput, onPreset }: WidgetProps) {
  const [loops, setLoops] = useState(3);
  const [limit, setLimit] = useState(10);
  const [looping, setLooping] = useState(true);
  const repeats = looping ? loops : 0;
  const all = [
    ...TURN,
    ...Array.from({ length: repeats }, () => [TURN[2], TURN[3]]).flat(),
    ['write summary', 'Writer agent', 3, 4] as const,
  ];
  const spans = all.slice(0, limit);
  let t = 0;
  const rows = spans.map((s) => {
    const start = t;
    t += s[2];
    return { name: s[0], who: s[1], start, dur: s[2], cost: s[3], looped: all.indexOf(s) >= 0 };
  });
  const seen = new Map<string, number>();
  const flagged = rows.map((r) => {
    const n = (seen.get(`${r.who}:${r.name}`) ?? 0) + 1;
    seen.set(`${r.who}:${r.name}`, n);
    return n >= 3;
  });
  const x = scaleLinear([0, Math.max(t, 20)], [150, 410]);
  const stopped = spans.length < all.length;
  return (
    <Frame
      title="Trace waterfall · one AML case"
      onPreset={onPreset}
      presets={[
        ['Healthy run', [false, 0, 10]],
        ['Looping run', [true, 4, 20]],
        ['Loop stopped by a step limit', [true, 6, 8]],
      ]}
      apply={([a, b, c]) => {
        setLooping(a as boolean);
        setLoops(b as number);
        setLimit(c as number);
      }}
      controls={
        <>
          <Toggle
            label="History agent returns nothing useful"
            checked={looping}
            onChange={tracked(onInput, 'looping', setLooping)}
          />
          <Slider
            label="Times the supervisor asks again"
            value={loops}
            min={0}
            max={6}
            onChange={tracked(onInput, 'loops', setLoops)}
          />
          <Slider
            label="Step limit"
            value={limit}
            min={4}
            max={20}
            onChange={tracked(onInput, 'limit', setLimit)}
          />
          <Stat label="Time (s)" value={String(t)} />
          <Stat label="Cost (units)" value={String(rows.reduce((n, r) => n + r.cost, 0))} />
        </>
      }
      note={
        <>
          <Verdict
            ok={!flagged.some(Boolean)}
            yes="no repeated span"
            no="loop detected: same agent, same action, 3 times"
          />
          {stopped && (
            <p>
              The step limit ended the run. It must end with a hand-off to a person, not a partial
              answer.
            </p>
          )}
        </>
      }
    >
      <svg
        className="chart"
        viewBox={`0 0 420 ${rows.length * 22 + 10}`}
        role="img"
        aria-label={rows.map((r) => `${r.who} ${r.name} ${r.dur} seconds`).join(', ')}
      >
        {rows.map((r, i) => (
          <g key={i}>
            <text x="4" y={18 + i * 22}>{`${r.name}${flagged[i] ? ' ↻' : ''}`}</text>
            <rect
              className={flagged[i] ? 'hot' : r.who === 'Supervisor' ? 'bar-b' : 'bar-a'}
              x={x(r.start)}
              y={6 + i * 22}
              height="15"
              width={x(r.start + r.dur) - x(r.start)}
            >
              <title>{r.who}</title>
            </rect>
          </g>
        ))}
      </svg>
    </Frame>
  );
}

export function Tokens({ onInput, onPreset }: WidgetProps) {
  const [agents, setAgents] = useState(4);
  const [rounds, setRounds] = useState(3);
  const [context, setContext] = useState(5000);
  const [budget, setBudget] = useState(0.5);
  const r = tokenMultiplication({ agents, rounds, context, output: 500, inPrice: 3, outPrice: 15 });
  const single = tokenMultiplication({
    agents: 1,
    rounds,
    context,
    output: 500,
    inPrice: 3,
    outPrice: 15,
  });
  const x = scaleLinear([0, Math.max(r.cost, budget, single.cost)], [0, 220]);
  return (
    <Frame
      title="Token multiplication"
      onPreset={onPreset}
      presets={[
        ['One agent', [1, 3, 5000]],
        ['Small team', [4, 3, 5000]],
        ['Committee with long history', [6, 8, 20000]],
      ]}
      apply={([a, b, c]) => {
        setAgents(a!);
        setRounds(b!);
        setContext(c!);
      }}
      controls={
        <>
          <Slider
            label="Agents"
            value={agents}
            min={1}
            max={10}
            onChange={tracked(onInput, 'agents', setAgents)}
          />
          <Slider
            label="Rounds"
            value={rounds}
            min={1}
            max={12}
            onChange={tracked(onInput, 'rounds', setRounds)}
          />
          <Slider
            label="Context per call (tokens)"
            value={context}
            min={1000}
            max={40000}
            step={1000}
            onChange={tracked(onInput, 'context', setContext)}
          />
          <Slider
            label="Budget per task"
            value={budget}
            min={0.05}
            max={3}
            step={0.05}
            show={budget.toFixed(2)}
            onChange={tracked(onInput, 'budget', setBudget)}
          />
        </>
      }
      note={
        <>
          <Verdict
            ok={r.cost <= budget}
            yes="within budget"
            no="over budget: the kill switch should fire"
          />
          <p>
            Illustrative prices: 3 per million input tokens, 15 per million output, 500 output
            tokens per call. Put your provider’s prices in your own estimate.
          </p>
        </>
      }
    >
      <svg
        className="chart"
        viewBox="0 0 420 110"
        role="img"
        aria-label={`Cost ${r.cost.toFixed(2)} against one agent ${single.cost.toFixed(2)} and budget ${budget.toFixed(2)}`}
      >
        {(
          [
            ['one agent', single.cost, 'bar-b'],
            ['this design', r.cost, r.cost > budget ? 'hot' : 'bar-a'],
          ] as const
        ).map(([name, v, cls], i) => (
          <g key={name}>
            <text x="4" y={30 + i * 40}>
              {name}
            </text>
            <rect className={cls} x="130" y={16 + i * 40} height="20" width={x(v)} />
            <text x={136 + x(v)} y={30 + i * 40}>
              {v.toFixed(2)}
            </text>
          </g>
        ))}
        <line className="mark" x1={130 + x(budget)} x2={130 + x(budget)} y1="6" y2="94" />
        <text x={130 + x(budget)} y="106" textAnchor="middle">
          budget
        </text>
      </svg>
      <div className="stats">
        <Stat label="Model calls" value={String(r.calls)} />
        <Stat label="Tokens per task" value={r.tokens.toLocaleString('en-GB')} />
      </div>
    </Frame>
  );
}
