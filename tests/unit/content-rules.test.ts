import { describe, expect, it } from 'vitest';
import { checkAnswers, checkOrder } from '../../scripts/content-rules';

const body = (tags: string[]) => tags.map((t) => `<${t}>\n\ntext\n\n</${t}>`).join('\n\n');
const ALL = [
  'Problem',
  'MentalModel',
  'DiagramBlock',
  'Formulae',
  'TradeOffs',
  'FailureModes',
  'InterviewQA',
  'Checkpoint',
];

describe('section order (BRIEF section 4)', () => {
  it('accepts all eight in order', () => expect(checkOrder(body(ALL), true)).toEqual([]));
  it('allows Formulae to be absent when not required', () => {
    expect(checkOrder(body(ALL.filter((t) => t !== 'Formulae')), false)).toEqual([]);
  });
  it('requires Formulae when the module has formulae', () => {
    expect(checkOrder(body(ALL.filter((t) => t !== 'Formulae')), true)).not.toEqual([]);
  });
  it('fails on a missing section', () => {
    expect(checkOrder(body(ALL.filter((t) => t !== 'FailureModes')), true)).not.toEqual([]);
  });
  it('fails when sections are out of order', () => {
    expect(checkOrder(body([ALL[1]!, ALL[0]!, ...ALL.slice(2)]), true)).not.toEqual([]);
  });
  it('fails on a repeated section', () => {
    expect(checkOrder(body([...ALL, 'Problem']), true)).not.toEqual([]);
  });
  it('ignores tags quoted in code', () => {
    expect(checkOrder(`${body(ALL)}\n\n\`\`\`txt\n<Problem>\n\`\`\``, true)).toEqual([]);
  });
});

describe('spoken answer length (BRIEF section 4: about 60 to 90 seconds)', () => {
  const qa = (words: number) => [{ a: Array.from({ length: words }, () => 'word').join(' ') }];
  it.each([150, 220])('accepts %i words', (n) => expect(checkAnswers(qa(n))).toEqual([]));
  it.each([149, 221])('rejects %i words', (n) => expect(checkAnswers(qa(n))).toHaveLength(1));
  it('names the answer that fails', () => {
    expect(checkAnswers([...qa(150), ...qa(10)])[0]).toContain('answer 2 has 10 words');
  });
});
