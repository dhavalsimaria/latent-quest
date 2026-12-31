import type { TopicId } from './types';

export interface BadgeContext {
  complete: (moduleKey: string) => boolean;
  topicDone: (topic: TopicId) => boolean;
  allDiagrams: (topic: TopicId) => boolean;
  has: (eventId: string) => boolean;
  perfects: number;
  longestStreak: number;
  bestBoss: number;
}

export interface Badge {
  id: string;
  name: string;
  /** Two or three letters stamped on the seal. */
  mark: string;
  hint: string;
  earned: (c: BadgeContext) => boolean;
}

const TOPICS: TopicId[] = ['rag', 'multi-agent', 'golden-dataset'];
const module = (id: string, name: string, mark: string, key: string, where: string): Badge => ({
  id,
  name,
  mark,
  hint: `Complete ${where}.`,
  earned: (c) => c.complete(key),
});

export const BADGES: Badge[] = [
  module('first-retrieval', 'First Retrieval', 'FR', 'rag-01', 'RAG module 1'),
  module('chunk-norris', 'Chunk Norris', 'CN', 'rag-02', 'RAG module 2'),
  {
    id: 'fusion-reactor',
    name: 'Fusion Reactor',
    mark: 'RRF',
    hint: 'Hit the target ranking in the rank fusion calculator.',
    earned: (c) => c.has('feat:rrf-fusion'),
  },
  module('supervisor', 'Supervisor', 'SV', 'ma-02', 'multi-agent module 2'),
  {
    id: 'trifecta-breaker',
    name: 'Trifecta Breaker',
    mark: 'TB',
    hint: 'Score 5 of 5 on multi-agent module 7.',
    earned: (c) => c.has('quiz:ma-07:perfect'),
  },
  module('kappa-keeper', 'Kappa Keeper', 'κ', 'gd-04', 'golden dataset module 4'),
  module('gatekeeper', 'Gatekeeper', 'GK', 'gd-08', 'golden dataset module 8'),
  module('drift-hunter', 'Drift Hunter', 'DH', 'gd-09', 'golden dataset module 9'),
  {
    id: 'master-rag',
    name: 'RAG Master',
    mark: 'R',
    hint: 'Complete every RAG module.',
    earned: (c) => c.topicDone('rag'),
  },
  {
    id: 'master-multi-agent',
    name: 'Multi-agent Master',
    mark: 'M',
    hint: 'Complete every multi-agent module.',
    earned: (c) => c.topicDone('multi-agent'),
  },
  {
    id: 'master-golden-dataset',
    name: 'Golden Dataset Master',
    mark: 'G',
    hint: 'Complete every golden dataset module.',
    earned: (c) => c.topicDone('golden-dataset'),
  },
  {
    id: 'polymath',
    name: 'Polymath',
    mark: 'RMG',
    hint: 'Complete all three topics.',
    earned: (c) => TOPICS.every(c.topicDone),
  },
  {
    id: 'streak-7',
    name: 'Seven Days',
    mark: '7',
    hint: 'Reach a 7-day streak.',
    earned: (c) => c.longestStreak >= 7,
  },
  {
    id: 'streak-30',
    name: 'Thirty Days',
    mark: '30',
    hint: 'Reach a 30-day streak.',
    earned: (c) => c.longestStreak >= 30,
  },
  {
    id: 'perfectionist',
    name: 'Perfectionist',
    mark: '10',
    hint: 'Score 5 of 5 on ten quizzes.',
    earned: (c) => c.perfects >= 10,
  },
  {
    id: 'architects-eye',
    name: "Architect's Eye",
    mark: 'AE',
    hint: 'Explore every diagram in one topic.',
    earned: (c) => TOPICS.some(c.allDiagrams),
  },
  {
    id: 'boss-slayer',
    name: 'Boss Slayer',
    mark: 'BS',
    hint: 'Score 24 or more of 32 on a boss drill.',
    earned: (c) => c.bestBoss >= 24,
  },
];
