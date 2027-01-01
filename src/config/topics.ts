import type { TopicId } from '../lib/progress/types';

export const topics: Record<
  TopicId,
  { title: string; short: string; sheet: string; blurb: string }
> = {
  rag: {
    title: 'Retrieval-Augmented Generation',
    short: 'RAG',
    sheet: 'R',
    blurb:
      'From a naive retrieve-then-answer loop to a multi-tenant system that can survive an audit.',
  },
  'multi-agent': {
    title: 'Multi-agent architecture',
    short: 'Multi-agent',
    sheet: 'M',
    blurb: 'When one agent is enough, when it is not, and what each extra one costs you.',
  },
  'golden-dataset': {
    title: 'Golden datasets',
    short: 'Golden datasets',
    sheet: 'G',
    blurb: 'The labelled cases that decide whether a change ships, and the statistics behind them.',
  },
};

/** Shown as locked cards on the dashboard (BRIEF section 2). */
export const laterTopics = [
  'Evals and Observability',
  'AI Security',
  'Auth and Identity',
  'System Design',
] as const;
