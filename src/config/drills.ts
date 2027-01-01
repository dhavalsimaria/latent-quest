// Boss drill scenarios and the shared eight-criterion rubric (BRIEF section 8).
import type { TopicId } from '../lib/progress/types';

export const CRITERIA = [
  'Requirements and scoping',
  'Estimation',
  'Architecture soundness',
  'Depth and trade-offs',
  'Security and compliance',
  'Evaluation and observability',
  'Cost and latency',
  'Communication and prioritisation',
] as const;

interface Drill {
  title: string;
  scenario: string;
  /** Diagram id revealed after submit. */
  reference: string;
  /** One topic-specific question per criterion, in rubric order. */
  prompts: [string, string, string, string, string, string, string, string];
}

export const drills: Record<TopicId, Drill> = {
  rag: {
    title: 'Design a RAG copilot for a bank compliance team',
    scenario:
      'A bank wants analysts to ask questions across 40,000 policy and regulatory documents. Twelve business units, each may see only its own procedures plus group policy. Documents change daily. Answers must cite paragraphs, and auditors ask what was shown to whom. Budget and latency targets are yours to propose and defend.',
    reference: 'rag-reference',
    prompts: [
      'What does a wrong answer cost, and how fresh must the index be?',
      'Chunks, vectors, storage, queries per day, tokens per query: show the arithmetic.',
      'Are ingestion and query separate, and does each component earn its place?',
      'Which alternatives did you reject (chunking, hybrid search, re-ranking), and why?',
      'Tenant isolation, ACLs (Access Control Lists), PII (Personally Identifiable Information), residency.',
      'What is in the golden set, and what blocks a release?',
      'Where do caching and model routing apply, and where are they unsafe?',
      'Did you lead with the riskiest decision?',
    ],
  },
  'multi-agent': {
    title: 'Design a multi-agent system for AML alert investigation',
    scenario:
      'A payments firm gets 3,000 AML (Anti-Money Laundering) alerts a day. Investigators spend most of their time gathering account history, counterparties and news before judging. Design agents that prepare the case. A human decides and files. Regulators must be able to reconstruct every step.',
    reference: 'ma-reference',
    prompts: [
      'What autonomy does the system have, and what stays with a person?',
      'Alerts per hour, model calls and tokens per case, peak concurrency.',
      'Is orchestration justified over one agent with tools?',
      'Which state is shared, how is a crashed run resumed, what did you reject?',
      'Least privilege per agent, injection defence on retrieved text, human approval points.',
      'Trajectory and outcome evals, loop detection, what you trace.',
      'Budget per agent and per case, kill switches, what runs in parallel.',
      'Could an auditor follow your explanation?',
    ],
  },
  'golden-dataset': {
    title: 'Design the evaluation dataset strategy for invoice extraction',
    scenario:
      'A FinTech extracts supplier, IBAN, amounts and due dates from invoices in eight languages for 20 business customers. A new model is proposed every few weeks. Design the golden datasets and gates that decide whether it ships. You have two part-time domain experts.',
    reference: 'gd-reference',
    prompts: [
      'Which decisions does the dataset gate, and which fields are critical?',
      'Dataset size per slice, labelling cost, width of the confidence interval.',
      'Sourcing, curation, storage and how a run is recorded.',
      'Sourcing mix, versioning and CI (Continuous Integration) pipeline: what did you trade away?',
      'PII in labelled data, tenant separation, erasure requests.',
      'Grader calibration, slice metrics, leakage between development and held-out sets.',
      'Labelling budget, run cost and refresh cadence.',
      'Is the first month of work obvious from your answer?',
    ],
  },
};
