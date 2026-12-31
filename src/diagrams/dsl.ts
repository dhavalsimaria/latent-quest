import type { DiagramSpec, EdgeStyle, NodeKind } from './types';

const COL = 220;
const ROW = 118;

type Node = [
  id: string,
  label: string,
  kind: NodeKind,
  col: number,
  row: number,
  detail: string,
  extra?: { lane?: string; term?: string },
];

/**
 * Compact authoring for flow diagrams. Positions are grid cells.
 * Edges are "from>to" or "from>to|label", optionally prefixed "data:", "async:" or "control:".
 * Steps are [title, narration, "space separated node ids"].
 */
export function flow(
  id: string,
  title: string,
  description: string,
  parts: {
    lanes?: [id: string, label: string][];
    nodes: Node[];
    edges: string[];
    steps: [title: string, narration: string, highlight: string][];
  },
): DiagramSpec {
  return {
    id,
    title,
    description,
    lanes: (parts.lanes ?? []).map(([laneId, label]) => ({ id: laneId, label })),
    nodes: parts.nodes.map(([nid, label, kind, col, row, detail, extra]) => ({
      id: nid,
      label,
      kind,
      x: col * COL,
      y: row * ROW,
      detail,
      ...(extra?.lane ? { lane: extra.lane } : {}),
      ...(extra?.term ? { glossaryTerm: extra.term } : {}),
    })),
    edges: parts.edges.map((e, i) => {
      // Author-written literals only, at build time and in the bundle; no untrusted input.
      // eslint-disable-next-line security/detect-unsafe-regex
      const m = /^(?:(data|async|control):)?([\w-]+)>([\w-]+)(?:\|(.*))?$/.exec(e);
      if (!m) throw new Error(`${id}: bad edge "${e}"`);
      return {
        id: `e${i}`,
        from: m[2]!,
        to: m[3]!,
        style: (m[1] as EdgeStyle | undefined) ?? 'sync',
        ...(m[4] ? { label: m[4] } : {}),
      };
    }),
    steps: parts.steps.map(([stepTitle, narration, highlight], i) => ({
      id: `s${i + 1}`,
      title: stepTitle,
      narration,
      highlight: highlight.split(' '),
    })),
  };
}
