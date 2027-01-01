import { checkAll } from './content-rules';

const EXPECTED = { rag: 12, 'multi-agent': 13, 'golden-dataset': 12 } as const;
const LABEL = {
  rag: 'RAG',
  'multi-agent': 'Multi-agent',
  'golden-dataset': 'Golden dataset',
} as const;

const { modules, errors } = checkAll();
let total = 0;
for (const [topic, want] of Object.entries(EXPECTED) as [keyof typeof EXPECTED, number][]) {
  const have = modules.filter((m) => m.data.topic === topic);
  total += have.length;
  console.log(`${LABEL[topic]} ${have.length}`);
  if (have.length !== want) errors.push(`${LABEL[topic]}: expected ${want}, found ${have.length}`);
  const orders = have.map((m) => m.data.order).sort((a, b) => a - b);
  if (orders.some((o, i) => o !== i + 1)) errors.push(`${LABEL[topic]}: orders are not 1..n`);
}
console.log(`total ${total}`);
if (errors.length) {
  console.error(`\n${errors.join('\n')}`);
  process.exit(1);
}
console.log(
  'All modules: sections in order, diagrams registered, 5 quiz questions, 5+ interview questions, 3+ glossary terms, golden modules have formulae.',
);
