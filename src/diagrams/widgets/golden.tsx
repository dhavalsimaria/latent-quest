import { scaleLinear } from 'd3-scale';
import { area, line } from 'd3-shape';
import { useState } from 'react';
import { kAnonymity } from '../../lib/formulae/retrieval';
import {
  cohensKappa,
  coverage,
  erasureBudget,
  marginOfError,
  nonInferiority,
  perTenantSample,
  psi,
  wilsonLower,
  Z,
} from '../../lib/formulae/stats';
import type { WidgetProps } from '../types';
import { Frame, pct, Slider, Stat, Toggle, tracked, Verdict } from './ui';

export function Kappa({ onInput, onPreset }: WidgetProps) {
  const [t, setT] = useState([40, 5, 10, 45]);
  const set = (i: number) => (v: number) => {
    onInput(`cell-${i}`);
    setT(t.map((x, j) => (j === i ? v : x)));
  };
  const r = cohensKappa(t[0]!, t[1]!, t[2]!, t[3]!);
  const band =
    r.kappa >= 0.8
      ? 'strong'
      : r.kappa >= 0.6
        ? 'usable, tighten the guideline'
        : 'too weak to gate on';
  const labels = ['Both say flag', 'Only A says flag', 'Only B says flag', 'Both say clear'];
  return (
    <Frame
      title="Cohen’s kappa · two labellers"
      onPreset={onPreset}
      presets={[
        ['Worked table', [40, 5, 10, 45]],
        ['Rare class, high agreement', [1, 4, 4, 91]],
        ['Perfect', [30, 0, 0, 70]],
      ]}
      apply={(v) => setT(v as number[])}
      controls={
        <>
          {labels.map((l, i) => (
            <Slider key={l} label={l} value={t[i]!} min={0} max={100} onChange={set(i)} />
          ))}
        </>
      }
      note={
        <p>The bands are common rules of thumb, not a standard. Set the bar your decision needs.</p>
      }
    >
      <table>
        <thead>
          <tr>
            <th>Counts</th>
            <th>B flags</th>
            <th>B clears</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>A flags</th>
            <td className="mono">{t[0]}</td>
            <td className="mono">{t[1]}</td>
          </tr>
          <tr>
            <th>A clears</th>
            <td className="mono">{t[2]}</td>
            <td className="mono">{t[3]}</td>
          </tr>
        </tbody>
      </table>
      <div className="stats">
        <Stat label="Observed agreement" value={pct(r.observed)} />
        <Stat label="Expected by chance" value={pct(r.expected)} />
        <Stat label="Kappa" value={r.kappa.toFixed(2)} />
      </div>
      <Verdict ok={r.kappa >= 0.6} yes={band} no={band} />
    </Frame>
  );
}

const ZS = [
  ['90%', Z.two90],
  ['95%', Z.two95],
  ['99%', Z.two99],
] as const;

export function Margin({ onInput, onPreset }: WidgetProps) {
  const [z, setZ] = useState<number>(Z.two95);
  const [p, setP] = useState(90);
  const [n, setN] = useState(139);
  const m = marginOfError(z, p / 100, n);
  const x = scaleLinear([20, 1000], [40, 405]);
  const y = scaleLinear([0, 0.25], [160, 12]);
  const xs = Array.from({ length: 99 }, (_, i) => 20 + i * 10);
  return (
    <Frame
      title="Margin of error against n"
      onPreset={onPreset}
      presets={[
        ['35 cases', [Z.two95, 90, 35]],
        ['139 cases', [Z.two95, 90, 139]],
        ['Worst case p, 99%', [Z.two99, 50, 385]],
      ]}
      apply={([a, b, c]) => {
        setZ(a!);
        setP(b!);
        setN(c!);
      }}
      controls={
        <>
          <Slider
            label="z (confidence)"
            value={ZS.findIndex((v) => v[1] === z)}
            min={0}
            max={2}
            show={`${z} (${ZS.find((v) => v[1] === z)?.[0]})`}
            onChange={tracked(onInput, 'z', (i: number) => setZ(ZS[i]![1]))}
          />
          <Slider
            label="Expected pass rate, p (%)"
            value={p}
            min={50}
            max={99}
            onChange={tracked(onInput, 'p', setP)}
          />
          <Slider
            label="Cases, n"
            value={n}
            min={20}
            max={1000}
            onChange={tracked(onInput, 'n', setN)}
          />
          <Stat label="Margin of error" value={`±${pct(m)}`} />
        </>
      }
      note={
        <p>
          Normal approximation. Near 0% or 100%, or for small n, use the Wilson interval instead.
        </p>
      }
    >
      <svg
        className="chart"
        viewBox="0 0 420 190"
        role="img"
        aria-label={`With ${n} cases the margin is plus or minus ${pct(m)}`}
      >
        {y.ticks(5).map((t) => (
          <g key={t}>
            <line className="axis" x1="40" x2="405" y1={y(t)} y2={y(t)} />
            <text x="34" y={y(t) + 4} textAnchor="end">
              {pct(t, 0)}
            </text>
          </g>
        ))}
        <path
          className="line-a"
          d={
            line<number>()
              .x((v) => x(v))
              .y((v) => y(marginOfError(z, p / 100, v)))(xs) ?? ''
          }
        />
        <circle className="hot" cx={x(n)} cy={y(Math.min(m, 0.25))} r="6" />
        <text x="222" y="182" textAnchor="middle">
          cases, 20 to 1000
        </text>
      </svg>
    </Frame>
  );
}

export function ZScore({ onInput, onPreset }: WidgetProps) {
  const [z, setZ] = useState<number>(Z.two95);
  const [oneSided, setOneSided] = useState(false);
  const x = scaleLinear([-3.5, 3.5], [15, 405]);
  const y = scaleLinear([0, 0.42], [160, 12]);
  const pdf = (v: number) => Math.exp((-v * v) / 2) / Math.sqrt(2 * Math.PI);
  const xs = Array.from({ length: 141 }, (_, i) => -3.5 + i * 0.05);
  const inside = xs.filter((v) => v <= z + 1e-9 && (oneSided || v >= -z - 1e-9));
  const c = coverage(z);
  const level = oneSided ? (1 + c) / 2 : c;
  return (
    <Frame
      title="z-score and the area it covers"
      onPreset={onPreset}
      presets={[
        ['90% two-sided', [Z.two90, false]],
        ['95% two-sided', [Z.two95, false]],
        ['95% one-sided', [Z.one95, true]],
        ['99% two-sided', [Z.two99, false]],
      ]}
      apply={([a, b]) => {
        setZ(a as number);
        setOneSided(b as boolean);
      }}
      controls={
        <>
          <Slider
            label="z"
            value={z}
            min={0.5}
            max={3}
            step={0.001}
            show={z.toFixed(3)}
            onChange={tracked(onInput, 'z', setZ)}
          />
          <Toggle
            label="One-sided (only a floor matters)"
            checked={oneSided}
            onChange={tracked(onInput, 'sides', setOneSided)}
          />
          <Stat label="Confidence level" value={pct(level)} />
        </>
      }
    >
      <svg
        className="chart"
        viewBox="0 0 420 185"
        role="img"
        aria-label={`z of ${z.toFixed(3)} covers ${pct(level)}`}
      >
        <path
          className="area"
          d={
            area<number>()
              .x((v) => x(v))
              .y0(y(0))
              .y1((v) => y(pdf(v)))(inside) ?? ''
          }
        />
        <path
          className="line-a"
          d={
            line<number>()
              .x((v) => x(v))
              .y((v) => y(pdf(v)))(xs) ?? ''
          }
        />
        <line className="axis" x1="15" x2="405" y1={y(0)} y2={y(0)} />
        {(oneSided ? [z] : [-z, z]).map((v) => (
          <g key={v}>
            <line className="mark" x1={x(v)} x2={x(v)} y1={y(0)} y2={y(pdf(v)) - 6} />
            <text x={x(v)} y="176" textAnchor="middle">
              {v.toFixed(2)}
            </text>
          </g>
        ))}
      </svg>
    </Frame>
  );
}

/** A horizontal 0–100% axis with an interval bar and a threshold. */
function Interval({
  point,
  low,
  floor,
  from,
  label,
}: {
  point: number;
  low: number;
  floor: number;
  from: number;
  label: string;
}) {
  const x = scaleLinear([from, Math.max(1, point) * 1], [20, 400]).clamp(true);
  return (
    <svg className="chart" viewBox="0 0 420 90" role="img" aria-label={label}>
      <line className="axis" x1="20" x2="400" y1="45" y2="45" />
      <rect className="area" x={x(low)} y="33" width={Math.max(0, x(point) - x(low))} height="24" />
      <line className="line-a" x1={x(low)} x2={x(low)} y1="28" y2="62" />
      <circle className="bar-a" cx={x(point)} cy="45" r="6" />
      <line className="mark" x1={x(floor)} x2={x(floor)} y1="16" y2="70" />
      <text x={x(floor)} y="12" textAnchor="middle">
        floor
      </text>
      <text x={x(low)} y="80" textAnchor="middle">
        lower bound
      </text>
      <text x={x(point)} y="28" textAnchor="middle">
        observed
      </text>
    </svg>
  );
}

export function Wilson({ onInput, onPreset }: WidgetProps) {
  const [n, setN] = useState(139);
  const [ok, setOk] = useState(130);
  const [floor, setFloor] = useState(90);
  const correct = Math.min(ok, n);
  const low = wilsonLower(correct, n);
  const p = correct / n;
  return (
    <Frame
      title="Wilson 95% lower bound against a floor"
      onPreset={onPreset}
      presets={[
        ['130 of 139, floor 90%', [130, 139, 90]],
        ['Same rate, 5× the cases', [650, 695, 90]],
        ['Small and perfect', [20, 20, 90]],
      ]}
      apply={([a, b, c]) => {
        setOk(a!);
        setN(b!);
        setFloor(c!);
      }}
      controls={
        <>
          <Slider
            label="Cases, n"
            value={n}
            min={10}
            max={1000}
            onChange={tracked(onInput, 'n', setN)}
          />
          <Slider
            label="Correct"
            value={correct}
            min={0}
            max={n}
            onChange={tracked(onInput, 'correct', setOk)}
          />
          <Slider
            label="Required floor (%)"
            value={floor}
            min={50}
            max={99}
            onChange={tracked(onInput, 'floor', setFloor)}
          />
          <Stat label="Point estimate" value={pct(p)} />
          <Stat label="Wilson lower bound" value={pct(low)} />
        </>
      }
      note={<Verdict ok={low >= floor / 100} yes="passes the floor" no="fails the floor" />}
    >
      <Interval
        point={p}
        low={low}
        floor={floor / 100}
        from={Math.max(0, Math.min(low, floor / 100) - 0.05)}
        label={`Observed ${pct(p)}, lower bound ${pct(low)}, floor ${floor}%`}
      />
    </Frame>
  );
}

export function NonInferiority({ onInput, onPreset }: WidgetProps) {
  const [n, setN] = useState(556);
  const [b, setB] = useState(12);
  const [c, setC] = useState(20);
  const [m, setM] = useState(1);
  const r = nonInferiority(n, b, c, m / 100);
  const span = Math.max(
    5,
    Math.ceil(Math.abs(r.lower * 100)) + 1,
    Math.ceil(Math.abs(r.delta * 100)) + 1,
  );
  const x = scaleLinear([-span, span], [20, 400]).clamp(true);
  const pts = (v: number) => `${v >= 0 ? '+' : '−'}${Math.abs(v * 100).toFixed(2)}`;
  return (
    <Frame
      title="Paired non-inferiority gate"
      onPreset={onPreset}
      presets={[
        ['12 regressions, 20 fixes', [12, 20]],
        ['25 regressions, 15 fixes', [25, 15]],
      ]}
      apply={([a, d]) => {
        setN(556);
        setM(1);
        setB(a!);
        setC(d!);
      }}
      controls={
        <>
          <Slider
            label="Cases, n"
            value={n}
            min={50}
            max={2000}
            step={1}
            onChange={tracked(onInput, 'n', setN)}
          />
          <Slider
            label="Regressions, b (old right, new wrong)"
            value={b}
            min={0}
            max={60}
            onChange={tracked(onInput, 'b', setB)}
          />
          <Slider
            label="Fixes, c (old wrong, new right)"
            value={c}
            min={0}
            max={60}
            onChange={tracked(onInput, 'c', setC)}
          />
          <Slider
            label="Margin allowed (points)"
            value={m}
            min={0.5}
            max={5}
            step={0.5}
            onChange={tracked(onInput, 'margin', setM)}
          />
        </>
      }
      note={
        <Verdict
          ok={r.pass}
          yes="pass: not worse by more than the margin"
          no="fail: could be worse than the margin"
        />
      }
    >
      <svg
        className="chart"
        viewBox="0 0 420 90"
        role="img"
        aria-label={`Change ${pts(r.delta)} points, lower bound ${pts(r.lower)}, margin minus ${m}`}
      >
        <line className="axis" x1="20" x2="400" y1="45" y2="45" />
        <rect
          className="area"
          x={x(r.lower * 100)}
          y="33"
          width={Math.max(0, x(r.delta * 100) - x(r.lower * 100))}
          height="24"
        />
        <line className="line-a" x1={x(r.lower * 100)} x2={x(r.lower * 100)} y1="28" y2="62" />
        <circle className="bar-a" cx={x(r.delta * 100)} cy="45" r="6" />
        <line className="mark" x1={x(-m)} x2={x(-m)} y1="14" y2="70" />
        <line className="axis" x1={x(0)} x2={x(0)} y1="22" y2="68" strokeDasharray="3 3" />
        <text x={x(-m)} y="12" textAnchor="middle">{`−${m} margin`}</text>
        <text x={x(0)} y="84" textAnchor="middle">
          0
        </text>
      </svg>
      <div className="stats">
        <Stat label="Δ (points)" value={pts(r.delta)} />
        <Stat label="SE (points)" value={(r.se * 100).toFixed(2)} />
        <Stat label="Lower bound (points)" value={pts(r.lower)} />
      </div>
    </Frame>
  );
}

const RAILS = ['SEPA credit transfer', 'Card', 'SWIFT', 'SEPA Instant'];
const BASE = [40, 30, 20, 10];

export function Psi({ onInput, onPreset }: WidgetProps) {
  const [now, setNow] = useState([25, 30, 20, 25]);
  const r = psi(BASE, now);
  const total = now.reduce((a, b) => a + b, 0) || 1;
  const x = scaleLinear([0, 100], [0, 230]);
  return (
    <Frame
      title="Population Stability Index · payment mix"
      onPreset={onPreset}
      presets={[
        ['Worked shift', [25, 30, 20, 25]],
        ['No change', BASE],
        ['Instant takes over', [10, 20, 10, 60]],
      ]}
      apply={setNow}
      controls={
        <>
          {RAILS.map((rail, i) => (
            <Slider
              key={rail}
              label={`${rail} now (%)`}
              value={now[i]!}
              min={0}
              max={100}
              onChange={(v) => {
                onInput(`rail-${i}`);
                setNow(now.map((a, j) => (j === i ? v : a)));
              }}
            />
          ))}
        </>
      }
      note={
        <p>
          Baseline shares: 40, 30, 20, 10. Bins are renormalised if your sliders do not total 100.
          The 0.10 and 0.25 bands are a convention borrowed from credit scoring.
        </p>
      }
    >
      <svg
        className="chart"
        viewBox="0 0 420 190"
        role="img"
        aria-label={RAILS.map(
          (n, i) => `${n}: baseline ${BASE[i]}%, now ${Math.round((now[i]! / total) * 100)}%`,
        ).join('; ')}
      >
        {RAILS.map((rail, i) => (
          <g key={rail}>
            <text x="4" y={20 + i * 46}>
              {rail}
            </text>
            <rect className="bar-b" x="4" y={25 + i * 46} height="7" width={x(BASE[i]!)} />
            <rect
              className="bar-a"
              x="4"
              y={34 + i * 46}
              height="7"
              width={x((now[i]! / total) * 100)}
            />
            <text x="416" y={36 + i * 46} textAnchor="end">{`+${r.parts[i]!.toFixed(4)}`}</text>
          </g>
        ))}
      </svg>
      <div className="stats">
        <Stat label="PSI" value={r.total.toFixed(3)} />
      </div>
      <Verdict ok={r.band === 'stable'} yes="stable" no={`${r.band} shift`} />
    </Frame>
  );
}

export function TenantSample({ onInput, onPreset }: WidgetProps) {
  const [p, setP] = useState(90);
  const [e, setE] = useState(10);
  const [tenants, setTenants] = useState(20);
  const n = perTenantSample(Z.two95, p / 100, e / 100);
  return (
    <Frame
      title="Cases per tenant · n = ⌈z² p(1−p) / E²⌉"
      onPreset={onPreset}
      presets={[
        ['±10 points', [90, 10, 20]],
        ['±5 points', [90, 5, 20]],
        ['±3 points, 100 tenants', [90, 3, 100]],
      ]}
      apply={([a, b, c]) => {
        setP(a!);
        setE(b!);
        setTenants(c!);
      }}
      controls={
        <>
          <Slider
            label="Expected pass rate, p (%)"
            value={p}
            min={50}
            max={99}
            onChange={tracked(onInput, 'p', setP)}
          />
          <Slider
            label="Margin of error, E (points)"
            value={e}
            min={1}
            max={20}
            onChange={tracked(onInput, 'e', setE)}
          />
          <Slider
            label="Tenants"
            value={tenants}
            min={1}
            max={200}
            onChange={tracked(onInput, 'tenants', setTenants)}
          />
          <Stat label="Per tenant" value={n.toLocaleString('en-GB')} />
          <Stat label="All tenants" value={(n * tenants).toLocaleString('en-GB')} />
        </>
      }
      note={<p>z = 1.96 (95%, two-sided). Halving the margin needs about four times the cases.</p>}
    >
      <svg
        className="chart"
        viewBox="0 0 420 180"
        role="img"
        aria-label={`${tenants} tenants, ${n} cases each`}
      >
        {Array.from({ length: Math.min(tenants, 100) }, (_, i) => (
          <rect
            key={i}
            className="bar-b"
            x={6 + (i % 20) * 20.5}
            y={6 + Math.floor(i / 20) * 34}
            width="16"
            height={Math.max(2, Math.min(28, n / 25))}
          />
        ))}
        <text x="6" y="176">
          one bar per tenant (first 100), height grows with cases
        </text>
      </svg>
    </Frame>
  );
}

const PEOPLE = [
  [23, '56001', 'F'],
  [27, '56003', 'F'],
  [24, '56008', 'M'],
  [29, '56002', 'M'],
  [34, '56001', 'F'],
  [38, '56004', 'F'],
  [31, '56009', 'M'],
  [36, '56005', 'M'],
  [45, '56012', 'F'],
  [41, '56018', 'F'],
  [47, '56011', 'M'],
  [44, '56015', 'M'],
] as const;

export function KAnon({ onInput, onPreset }: WidgetProps) {
  const [age, setAge] = useState(0);
  const [zip, setZip] = useState(5);
  const [sex, setSex] = useState(true);
  const rows = PEOPLE.map(([a, z, s]) => [
    age === 0
      ? String(a)
      : `${Math.floor(a / (age * 10)) * age * 10}–${Math.floor(a / (age * 10)) * age * 10 + age * 10 - 1}`,
    z.slice(0, zip) + '•'.repeat(5 - zip),
    sex ? s : '*',
  ]);
  const keys = rows.map((r) => r.join('|'));
  const k = kAnonymity(keys);
  return (
    <Frame
      title="k-anonymity · quasi-identifiers"
      onPreset={onPreset}
      presets={[
        ['Raw records', [0, 5, true]],
        ['Age bands and area', [1, 3, true]],
        ['Coarser still', [2, 3, false]],
      ]}
      apply={([a, b, c]) => {
        setAge(a as number);
        setZip(b as number);
        setSex(c as boolean);
      }}
      controls={
        <>
          <Slider
            label="Age generalisation"
            value={age}
            min={0}
            max={2}
            show={['exact', '10-year bands', '20-year bands'][age]!}
            onChange={tracked(onInput, 'age', setAge)}
          />
          <Slider
            label="Postcode digits kept"
            value={zip}
            min={0}
            max={5}
            onChange={tracked(onInput, 'zip', setZip)}
          />
          <Toggle
            label="Keep sex column"
            checked={sex}
            onChange={tracked(onInput, 'sex', setSex)}
          />
          <Stat label="k (smallest group)" value={String(k)} />
        </>
      }
      note={
        <Verdict
          ok={k >= 3}
          yes="every record hides among at least 3"
          no="some record is nearly unique"
        />
      }
    >
      <table>
        <thead>
          <tr>
            <th>Age</th>
            <th>Postcode</th>
            <th>Sex</th>
            <th>Group size</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="mono">
              <td>{r[0]}</td>
              <td>{r[1]}</td>
              <td>{r[2]}</td>
              <td>{keys.filter((x) => x === keys[i]).length}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  );
}

const STAGES = ['Locate', 'Purge', 'Derived copies', 'Verify'];

export function Erasure({ onInput, onPreset }: WidgetProps) {
  const [days, setDays] = useState([3, 2, 5, 4]);
  const [limit, setLimit] = useState(30);
  const r = erasureBudget(days, limit);
  const x = scaleLinear([0, Math.max(limit, r.total)], [0, 400]);
  let at = 0;
  return (
    <Frame
      title="Erasure time budget"
      onPreset={onPreset}
      presets={[
        ['Indexed by subject', [3, 2, 5, 4]],
        ['No subject index', [15, 4, 10, 5]],
        ['Automated lineage', [1, 1, 2, 1]],
      ]}
      apply={(v) => setDays(v as number[])}
      controls={
        <>
          {STAGES.map((s, i) => (
            <Slider
              key={s}
              label={`${s} (days)`}
              value={days[i]!}
              min={0}
              max={20}
              onChange={(v) => {
                onInput(`stage-${i}`);
                setDays(days.map((d, j) => (j === i ? v : d)));
              }}
            />
          ))}
          <Slider
            label="Deadline (days)"
            value={limit}
            min={7}
            max={90}
            onChange={tracked(onInput, 'limit', setLimit)}
          />
          <Stat label="Total" value={`${r.total} days`} />
          <Stat label="Buffer" value={`${r.buffer} days`} />
        </>
      }
      note={
        <>
          <Verdict ok={r.buffer >= 0} yes="inside the deadline" no="deadline missed" />
          <p>
            GDPR (General Data Protection Regulation) Article 12(3) sets one month, extendable in
            defined cases. Ask your privacy team which clock applies.
          </p>
        </>
      }
    >
      <svg
        className="chart"
        viewBox="0 0 420 90"
        role="img"
        aria-label={`${r.total} days of a ${limit} day limit`}
      >
        {days.map((d, i) => {
          const start = at;
          at += d;
          return (
            <g key={STAGES[i]}>
              <rect
                className={i % 2 ? 'bar-b' : 'bar-a'}
                x={8 + x(start)}
                y="26"
                height="28"
                width={x(d)}
              />
              <text x={8 + x(start)} y={i % 2 ? 72 : 18}>
                {STAGES[i]}
              </text>
            </g>
          );
        })}
        <line className="mark" x1={8 + x(limit)} x2={8 + x(limit)} y1="10" y2="80" />
      </svg>
    </Frame>
  );
}
