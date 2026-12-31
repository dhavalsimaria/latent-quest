// Every diagram and widget, addressed by id. Content refers to these ids only.
import { drillFlows } from './specs/drills';
import { ragFlows } from './specs/rag';
import type { DiagramEntry, DiagramSpec } from './types';

const flows = (specs: DiagramSpec[]) =>
  Object.fromEntries(
    specs.map((spec) => [
      spec.id,
      { kind: 'flow', title: spec.title, spec } satisfies DiagramEntry,
    ]),
  );

export const registry: Record<string, DiagramEntry> = {
  ...flows(ragFlows),
  ...flows(drillFlows),
};
