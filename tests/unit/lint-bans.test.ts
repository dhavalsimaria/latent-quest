import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const eslint = new ESLint();
const errors = async (code: string, filePath: string) =>
  (await eslint.lintText(code, { filePath }))[0]!.messages.filter((m) => m.severity === 2);

describe('HTML injection sinks are lint errors (BRIEF 10A.4)', () => {
  it.each([
    [
      'dangerouslySetInnerHTML',
      'export const A = (p: { h: string }) => <div dangerouslySetInnerHTML={{ __html: p.h }} />;',
    ],
    ['innerHTML', 'export const f = (el: HTMLElement, s: string) => { el.innerHTML = s; };'],
    ['outerHTML', 'export const f = (el: HTMLElement, s: string) => { el.outerHTML = s; };'],
    [
      'insertAdjacentHTML',
      "export const f = (el: HTMLElement, s: string) => el.insertAdjacentHTML('beforeend', s);",
    ],
    ['eval', 'export const f = (s: string): unknown => eval(s);'],
    ['new Function', 'export const f = (s: string) => new Function(s);'],
    ['document.write', 'export const f = (s: string) => document.write(s);'],
  ])('%s', async (_name, code) => {
    expect((await errors(code, 'src/components/Probe.tsx')).length).toBeGreaterThan(0);
  });

  it('set:html in Astro files', async () => {
    const found = await errors(
      '---\nconst h = "<b>x</b>";\n---\n<div set:html={h} />\n',
      'src/components/Probe.astro',
    );
    expect(found.length).toBeGreaterThan(0);
  });
});
