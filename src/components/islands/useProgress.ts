import { useStore } from '@nanostores/react';
import { useEffect, useMemo, useState } from 'react';
import { derive } from '../../lib/progress/derive';
import { $progress, catalogue, localDay } from '../../lib/progress/store';

/** Derived progress, or null during server rendering and the first client paint. */
export function useProgress() {
  const state = useStore($progress);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return useMemo(() => {
    if (!ready) return null;
    const cat = catalogue();
    return { ...derive(state.events, cat, localDay()), events: state.events, catalogue: cat };
  }, [ready, state]);
}
