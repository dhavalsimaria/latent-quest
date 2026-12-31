// Every diagram and widget, addressed by id. Content refers to these ids only.
import { drillFlows } from './specs/drills';
import { goldenFlows } from './specs/golden';
import { maFlows } from './specs/multi-agent';
import { ragFlows } from './specs/rag';
import type { DiagramEntry, DiagramSpec } from './types';
import { widgets } from './widgets';

const flows = (specs: DiagramSpec[]) =>
  Object.fromEntries(
    specs.map((spec) => [
      spec.id,
      { kind: 'flow', title: spec.title, spec } satisfies DiagramEntry,
    ]),
  );

export const registry: Record<string, DiagramEntry> = {
  ...flows(ragFlows),
  ...flows(maFlows),
  ...flows(goldenFlows),
  ...flows(drillFlows),
  ...widgets,
};
