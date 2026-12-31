import { lazy, Suspense, useCallback, useMemo, useRef } from 'react';
import { registry } from '../../diagrams/registry';
import { record } from '../../lib/progress/store';

const FlowDiagram = lazy(() => import('../../diagrams/FlowDiagram'));

export default function DiagramHost({ id, moduleKey }: { id: string; moduleKey?: string }) {
  const entry = registry[id];
  const inputs = useRef(new Set<string>());
  const preset = useRef(false);

  const explored = useCallback(() => {
    if (moduleKey) record(`diagram:${moduleKey}:${id}`);
  }, [id, moduleKey]);

  // A widget counts as explored after two different inputs and one preset.
  const check = useCallback(() => {
    if (inputs.current.size >= 2 && preset.current) explored();
  }, [explored]);

  const Widget = useMemo(() => (entry?.kind === 'widget' ? lazy(entry.load) : null), [entry]);
  if (!entry) return null;

  return (
    <Suspense fallback={<p className="drafting widget">Drawing…</p>}>
      {entry.kind === 'flow' ? (
        <FlowDiagram spec={entry.spec} onExplored={explored} />
      ) : (
        Widget && (
          <Widget
            onInput={(name) => {
              inputs.current.add(name);
              check();
            }}
            onPreset={() => {
              preset.current = true;
              check();
            }}
          />
        )
      )}
    </Suspense>
  );
}
