import type { Catalogue } from '../../src/lib/progress/types';
import { SECTION_KEYS } from '../../src/lib/progress/types';

const mod = (key: string, topic: 'rag' | 'multi-agent' | 'golden-dataset', order: number) => ({
  key,
  topic,
  order,
  title: key,
  href: `/topics/${topic}/${key}`,
  sections: SECTION_KEYS.filter((s) => s !== 'formulae' || topic === 'golden-dataset'),
  diagrams: key === 'rag-01' ? ['rag-two-phase'] : [`${key}-d`],
  quiz: ['q1', 'q2', 'q3', 'q4', 'q5'],
});

const many = (topic: 'rag' | 'multi-agent' | 'golden-dataset', prefix: string, n: number) =>
  Array.from({ length: n }, (_, i) =>
    mod(`${prefix}-${String(i + 1).padStart(2, '0')}`, topic, i + 1),
  );

export const catalogue: Catalogue = {
  modules: [
    ...many('rag', 'rag', 12),
    ...many('multi-agent', 'ma', 13),
    ...many('golden-dataset', 'gd', 12),
  ],
};

/** An event at noon UTC on the given day. */
export const at = (
  id: string,
  day = '2026-06-01',
  extra: { ok?: boolean; score?: number } = {},
) => ({
  id,
  t: Date.parse(`${day}T12:00:00Z`),
  d: day,
  ...extra,
});
