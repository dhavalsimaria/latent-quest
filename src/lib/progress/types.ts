export const TOPIC_IDS = ['rag', 'multi-agent', 'golden-dataset'] as const;
export type TopicId = (typeof TOPIC_IDS)[number];

export const SECTION_KEYS = [
  'problem',
  'mental-model',
  'diagram',
  'formulae',
  'trade-offs',
  'failure-modes',
  'interview',
  'quiz',
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

/** Everything the client needs to know about content in order to check and score progress. */
export interface CatalogueModule {
  key: string;
  topic: TopicId;
  order: number;
  title: string;
  href: string;
  sections: readonly SectionKey[];
  diagrams: readonly string[];
  quiz: readonly string[];
}
export interface Catalogue {
  modules: CatalogueModule[];
}

export interface ProgressEvent {
  id: string;
  /** Epoch milliseconds. */
  t: number;
  /** The learner's local calendar day, YYYY-MM-DD. */
  d: string;
  /** Quiz answers only. */
  ok?: boolean;
  /** Boss drill only, 8 to 32. */
  score?: number;
}

export interface ProgressState {
  v: 1;
  events: ProgressEvent[];
}

export const emptyState = (): ProgressState => ({ v: 1, events: [] });
