import { useId, useState, type ReactNode } from 'react';
import type { WidgetProps } from '../types';

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  show,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  show?: string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id}>
        {label}: <strong className="mono">{show ?? value}</strong>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />{' '}
      {label}
    </label>
  );
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="label">{label}</span>
      <output aria-live="polite">{value}</output>
    </div>
  );
}

export function Verdict({ ok, yes, no }: { ok: boolean; yes: string; no: string }) {
  return (
    <p>
      <span className="verdict" data-ok={ok} role="status">
        {ok ? yes : no}
      </span>
    </p>
  );
}

/** Controls on the left (above on narrow screens), drawing and readouts on the right. */
export function Frame<T>({
  title,
  presets,
  apply,
  controls,
  children,
  note,
  onPreset,
}: {
  title: string;
  presets: [string, T][];
  apply: (value: T) => void;
  controls: ReactNode;
  children: ReactNode;
  note?: ReactNode;
  onPreset: WidgetProps['onPreset'];
}) {
  const [active, setActive] = useState<string | null>(null);
  return (
    <div className="drafting widget" role="group" aria-label={title}>
      <div className="widget-head">
        <p className="label">{title}</p>
        <div className="presets" role="group" aria-label="Presets">
          {presets.map(([name, value]) => (
            <button
              key={name}
              type="button"
              className="tool"
              aria-pressed={active === name}
              onClick={() => {
                setActive(name);
                apply(value);
                onPreset();
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="widget-grid">
        <div className="controls" onChange={() => setActive(null)}>
          {controls}
        </div>
        <div className="stage">{children}</div>
      </div>
      {note && <div className="widget-note">{note}</div>}
    </div>
  );
}

export const pct = (x: number, digits = 1) => `${(x * 100).toFixed(digits)}%`;

/** Reports which input changed, then applies the change. */
export const tracked =
  <V,>(onInput: WidgetProps['onInput'], name: string, set: (v: V) => void) =>
  (v: V) => {
    onInput(name);
    set(v);
  };
