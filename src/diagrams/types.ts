import type { ComponentType } from 'react';

export type NodeKind = 'service' | 'store' | 'model' | 'queue' | 'actor' | 'guard' | 'external';
export type EdgeStyle = 'sync' | 'async' | 'data' | 'control';

export interface DiagramSpec {
  id: string;
  title: string;
  /** Also the opening of "Read as text". */
  description: string;
  lanes: { id: string; label: string }[];
  nodes: {
    id: string;
    label: string;
    kind: NodeKind;
    lane?: string;
    x: number;
    y: number;
    detail: string;
    glossaryTerm?: string;
  }[];
  edges: { id: string; from: string; to: string; label?: string; style: EdgeStyle }[];
  steps: { id: string; title: string; highlight: string[]; narration: string }[];
}

export interface WidgetProps {
  /** Call when the learner changes an input, with the input's name. */
  onInput: (name: string) => void;
  /** Call when the learner picks a preset. */
  onPreset: () => void;
}

export type DiagramEntry =
  | { kind: 'flow'; title: string; spec: DiagramSpec }
  | {
      kind: 'widget';
      title: string;
      description: string;
      /** "Read as text" points. */
      text: string[];
      load: () => Promise<{ default: ComponentType<WidgetProps> }>;
    };
