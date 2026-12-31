import { describe, expect, it } from 'vitest';
import { derive } from '../../src/lib/progress/derive';
import { at, catalogue } from './fixtures';

const m = catalogue.modules[0]!;
const sections = m.sections.map((s) => at(`section:rag-01:${s}`));
const diagram = at('diagram:rag-01:rag-two-phase');
const pass = at('quiz:rag-01:pass');
const d = (events: ReturnType<typeof at>[]) => derive(events, catalogue, '2026-06-01');

describe('completion rules', () => {
  it('needs every section, every diagram and a passed quiz', () => {
    expect(d([...sections, diagram]).topics.rag.done).toBe(0);
    expect(d([...sections, pass]).topics.rag.done).toBe(0);
    expect(d([...sections.slice(1), diagram, pass]).topics.rag.done).toBe(0);
    expect(d([...sections, diagram, pass]).topics.rag).toEqual({ done: 1, total: 12 });
  });
  it('reports module state', () => {
    expect(d([]).modules['rag-01']!.status).toBe('new');
    expect(d([sections[0]!]).modules['rag-01']!.status).toBe('started');
    expect(d([...sections, diagram, pass]).modules['rag-01']!.status).toBe('done');
    expect(d([sections[0]!]).modules['rag-01']!.seen).toBe(1);
  });
});
