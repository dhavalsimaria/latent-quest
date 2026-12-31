import {
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/base.css';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DiagramSpec } from './types';

const NODE_W = 176;
const NODE_H = 58;

type BoxData = { label: string; kind: string; lit: boolean; dim: boolean; term: boolean };
type LaneData = { label: string };

function Box({ data }: NodeProps<Node<BoxData>>) {
  return (
    <div
      className="flow-node"
      data-kind={data.kind}
      data-lit={data.lit}
      data-dim={data.dim}
      data-term={data.term}
    >
      {(['Left', 'Top'] as const).map((p) => (
        <Handle key={p} id={p} type="target" position={Position[p]} isConnectable={false} />
      ))}
      <span className="kind">{data.kind}</span>
      <span>{data.label}</span>
      {(['Right', 'Bottom', 'Left', 'Top'] as const).map((p) => (
        <Handle key={p} id={p} type="source" position={Position[p]} isConnectable={false} />
      ))}
    </div>
  );
}

function Lane({ data }: NodeProps<Node<LaneData>>) {
  return (
    <div className="flow-lane">
      <span className="label">{data.label}</span>
    </div>
  );
}

const nodeTypes = { box: Box, lane: Lane };

/** Which side each end of an edge should leave from, given relative positions. */
function sides(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? ['Right', 'Left'] : (['Top', 'Top'] as const);
  return dy >= 0 ? (['Bottom', 'Top'] as const) : (['Left', 'Left'] as const);
}

type Point = { x: number; y: number };

/** Columns and rows swapped, so a wide drawing reads top to bottom. */
const transpose = (n: Point): Point => ({ x: (n.y / 118) * 210, y: (n.x / 220) * 100 });

/** Choose the orientation that lets the drawing be shown larger in this frame. */
function useTransposed(ref: React.RefObject<HTMLDivElement | null>, spec: DiagramSpec) {
  const [tall, setTall] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const zoom = (width: number, height: number, points: Point[]) => {
      const span = (k: 'x' | 'y') =>
        Math.max(...points.map((p) => p[k])) - Math.min(...points.map((p) => p[k]));
      return Math.min(1.6, width / (span('x') + NODE_W + 40), height / (span('y') + NODE_H + 60));
    };
    const ro = new ResizeObserver(([entry]) => {
      const width = entry!.contentRect.width;
      const wide = zoom(width, Math.min(576, window.innerHeight * 0.62), spec.nodes);
      const turned = zoom(
        width,
        Math.min(736, window.innerHeight * 0.8),
        spec.nodes.map(transpose),
      );
      setTall(turned > wide * 1.12);
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref, spec]);
  return tall;
}

interface Props {
  spec: DiagramSpec;
  onExplored: () => void;
}

function Canvas({ spec, onExplored }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const narrow = useTransposed(root, spec);
  const { fitView } = useReactFlow();
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [term, setTerm] = useState<string | null>(null);
  const last = spec.steps.length - 1;
  const lit = useMemo(() => new Set(spec.steps[step]?.highlight ?? []), [spec, step]);

  const go = useCallback(
    (i: number) => {
      const next = Math.max(-1, Math.min(last, i));
      setStep(next);
      if (next === last) onExplored();
    },
    [last, onExplored],
  );

  useEffect(() => {
    if (!playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => go(step + 1), step < 0 ? 0 : 2600);
    return () => clearTimeout(timer);
  }, [playing, step, last, go]);

  useEffect(() => {
    const onTerm = (e: Event) => setTerm((e as CustomEvent<string | null>).detail);
    window.addEventListener('lq:term', onTerm);
    return () => window.removeEventListener('lq:term', onTerm);
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => void fitView({ padding: 0.04 }));
    return () => cancelAnimationFrame(id);
  }, [narrow, fitView, spec]);

  const pos = useMemo(
    () => new Map(spec.nodes.map((n) => [n.id, narrow ? transpose(n) : { x: n.x, y: n.y }])),
    [spec, narrow],
  );

  const nodes: Node[] = useMemo(() => {
    const lanes: Node[] = spec.lanes.flatMap((lane) => {
      const members = spec.nodes.filter((n) => n.lane === lane.id).map((n) => pos.get(n.id)!);
      if (!members.length) return [];
      const x = Math.min(...members.map((p) => p.x)) - 14;
      const y = Math.min(...members.map((p) => p.y)) - 30;
      return [
        {
          id: `lane-${lane.id}`,
          type: 'lane',
          position: { x, y },
          data: { label: lane.label },
          width: Math.max(...members.map((p) => p.x)) + NODE_W + 14 - x,
          height: Math.max(...members.map((p) => p.y)) + NODE_H + 14 - y,
          selectable: false,
          focusable: false,
          zIndex: -1,
        },
      ];
    });
    return [
      ...lanes,
      ...spec.nodes.map((n) => ({
        id: n.id,
        type: 'box',
        position: pos.get(n.id)!,
        ariaLabel: `${n.label}, ${n.kind}. Press Enter for detail.`,
        data: {
          label: n.label,
          kind: n.kind,
          lit: lit.has(n.id) || selected === n.id,
          dim: step >= 0 && !lit.has(n.id),
          term: term !== null && n.glossaryTerm === term,
        },
      })),
    ];
  }, [spec, pos, lit, step, selected, term]);

  const edges: Edge[] = useMemo(
    () =>
      spec.edges.map((e) => {
        const [sourceHandle, targetHandle] = sides(pos.get(e.from)!, pos.get(e.to)!);
        const on = lit.has(e.from) && lit.has(e.to);
        return {
          id: e.id,
          source: e.from,
          target: e.to,
          sourceHandle: sourceHandle!,
          targetHandle: targetHandle!,
          type: 'smoothstep',
          pathOptions: { borderRadius: 2 },
          className: `e-${e.style} ${step >= 0 ? (on ? 'lit' : 'dim') : ''}`,
          focusable: false,
          markerEnd: { type: MarkerType.Arrow, width: 18, height: 18 },
          ...(e.label && !narrow ? { label: e.label } : {}),
        };
      }),
    [spec, pos, lit, step, narrow],
  );

  const detail = spec.nodes.find((n) => n.id === selected);
  const current = spec.steps[step];
  const styles = [...new Set(spec.edges.map((e) => e.style))];

  return (
    <div
      ref={root}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(step + 1);
        else if (e.key === 'ArrowLeft') go(step - 1);
        else if (e.key === 'Escape') setSelected(null);
        else if (e.key === 'Enter') {
          const id = (e.target as HTMLElement)
            .closest('.react-flow__node')
            ?.getAttribute('data-id');
          if (id && !id.startsWith('lane-')) setSelected(id);
          return;
        } else return;
        e.preventDefault();
      }}
    >
      <div className="drafting flow-frame" data-tall={narrow}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeClick={(_, n) => n.type === 'box' && setSelected(n.id)}
          nodesDraggable={false}
          nodesConnectable={false}
          edgesFocusable={false}
          zoomOnScroll={false}
          preventScrolling={false}
          panOnDrag
          minZoom={0.3}
          maxZoom={1.6}
          fitView
          fitViewOptions={{ padding: 0.04 }}
          proOptions={{ hideAttribution: true }}
          aria-label={spec.title}
        >
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>

      <div className="plate" aria-live="polite">
        {detail ? (
          <>
            <p className="label">{detail.kind}</p>
            <h4>{detail.label}</h4>
            <p className="muted">{detail.detail}</p>
            <button type="button" className="tool" onClick={() => setSelected(null)}>
              Back to the walk-through
            </button>
          </>
        ) : current ? (
          <>
            <p className="label">
              Step {step + 1} of {spec.steps.length}
            </p>
            <h4>{current.title}</h4>
            <p className="muted">{current.narration}</p>
          </>
        ) : (
          <p className="muted">
            {spec.description} Step through it, or select any box to see what it does.
          </p>
        )}
      </div>

      <div className="presets" role="group" aria-label="Step through the diagram">
        <button
          type="button"
          className="tool"
          onClick={() => {
            setSelected(null);
            go(step - 1);
          }}
          disabled={step < 0}
        >
          Previous
        </button>
        <button
          type="button"
          className="tool"
          data-testid="next-step"
          onClick={() => {
            setSelected(null);
            go(step + 1);
          }}
          disabled={step >= last}
        >
          Next step
        </button>
        <button
          type="button"
          className="tool"
          aria-pressed={playing}
          onClick={() => {
            setSelected(null);
            if (!playing && step >= last) setStep(-1);
            setPlaying(!playing);
          }}
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" className="tool" onClick={() => void fitView({ padding: 0.04 })}>
          Fit
        </button>
      </div>
      {styles.length > 1 && (
        <p className="legend" aria-label="Line styles">
          {styles.map((s) => (
            <span key={s} data-style={s}>
              {{ sync: 'request', async: 'asynchronous', data: 'data', control: 'control' }[s]}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}

export default function FlowDiagram(props: Props) {
  return (
    <ReactFlowProvider>
      <Canvas {...props} />
    </ReactFlowProvider>
  );
}
