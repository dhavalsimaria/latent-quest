// The content contract of BRIEF sections 4 and 13.5. Used by the build and by content:check.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { moduleSchema, type ModuleData } from '../src/content/schema';
import { registry } from '../src/diagrams/registry';

export const ROOT = 'src/content/modules';

const ORDER = [
  'Problem',
  'MentalModel',
  'DiagramBlock',
  'Formulae',
  'TradeOffs',
  'FailureModes',
  'InterviewQA',
  'Checkpoint',
];

const stripCode = (s: string) => s.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');

export function checkOrder(body: string, needsFormulae: boolean): string[] {
  const found = [...stripCode(body).matchAll(new RegExp(`<(${ORDER.join('|')})[\\s/>]`, 'g'))]
    .map((m) => m[1]!)
    // Several diagrams may sit together inside the diagram section.
    .filter((tag, i, all) => !(tag === 'DiagramBlock' && all[i - 1] === 'DiagramBlock'));
  const expected = ORDER.filter(
    (t) => t !== 'Formulae' || needsFormulae || found.includes('Formulae'),
  );
  return found.join(' ') === expected.join(' ')
    ? []
    : [`sections must be "${expected.join(' ')}", found "${found.join(' ')}"`];
}

/** 60 to 90 seconds at about 150 spoken words a minute. */
export function checkAnswers(qa: readonly { a: string }[]): string[] {
  return qa.flatMap(({ a }, i) => {
    const words = a.trim().split(/\s+/).length;
    return words >= 150 && words <= 220
      ? []
      : [`interview answer ${i + 1} has ${words} words, needs 150 to 220`];
  });
}

export interface ModuleFile {
  path: string;
  data: ModuleData;
  body: string;
}

export function readModules(): { modules: ModuleFile[]; errors: string[] } {
  const modules: ModuleFile[] = [];
  const errors: string[] = [];
  for (const topic of readdirSync(ROOT).sort()) {
    for (const file of readdirSync(join(ROOT, topic)).sort()) {
      if (!file.endsWith('.mdx')) continue;
      const path = join(ROOT, topic, file);
      try {
        const source = readFileSync(path, 'utf8');
        const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source);
        if (!m) throw new Error('no frontmatter');
        const parsed = moduleSchema.safeParse(parse(m[1]!));
        if (!parsed.success) {
          errors.push(
            ...parsed.error.issues.map((i) => `${path}: ${i.path.join('.')}: ${i.message}`),
          );
          continue;
        }
        if (parsed.data.topic !== topic) errors.push(`${path}: topic does not match its folder`);
        if (Number.parseInt(file, 10) !== parsed.data.order)
          errors.push(`${path}: order does not match the file name`);
        modules.push({ path, data: parsed.data, body: m[2]! });
      } catch (e) {
        errors.push(`${path}: ${(e as Error).message}`);
      }
    }
  }
  return { modules, errors };
}

export function checkModule({ path, data, body }: ModuleFile): string[] {
  const out = [...checkOrder(body, data.hasFormulae), ...checkAnswers(data.interviewQA)];
  const prose = stripCode(body);
  const blocks = [...prose.matchAll(/<DiagramBlock id="([\w-]+)"/g)].map((m) => m[1]!);
  const widgets = data.formulae.flatMap((f) => (f.widget ? [f.widget] : []));
  const shown = [...blocks, ...widgets];

  for (const id of new Set([...data.diagrams, ...shown])) {
    if (!registry[id]) out.push(`diagram "${id}" is not in the registry`);
    if (!data.diagrams.includes(id)) out.push(`diagram "${id}" is shown but not listed`);
    if (!shown.includes(id)) out.push(`diagram "${id}" is listed but never shown`);
  }
  if (shown.length !== new Set(shown).size) out.push('a diagram is shown twice');

  const terms = new Set(data.glossary.map((g) => g.term));
  for (const m of prose.matchAll(/<T t="([^"]+)"/g))
    if (!terms.has(m[1]!)) out.push(`term "${m[1]}" is not in the glossary`);

  const all = `${body}\n${JSON.stringify(data)}`.toLowerCase();
  for (const g of data.glossary) {
    if (!g.fullForm) continue;
    // Accept "TERM (Full Form" or "Full Form (TERM" in the lesson text.
    const full = g.fullForm.toLowerCase();
    if (!prose.toLowerCase().includes(full) && !all.includes(`${g.term.toLowerCase()} (${full}`))
      out.push(`full form of "${g.term}" never appears in the lesson`);
  }

  if (!/<UseCase[\s>]/.test(prose)) out.push('no real-life use case box');
  if ([...prose.matchAll(/<Failure\s/g)].length < 2) out.push('fewer than two failure modes');
  if (!/<Revisit[\s>]/.test(prose)) out.push('no "when to revisit" note in the trade-offs');
  if (data.estMinutes < 15 || data.estMinutes > 30) out.push('estMinutes must be 15 to 30');

  const lists = [...prose.matchAll(/(?:^[-*] .*(?:\n {2,}.*)*\n?)+/gm)].map(
    (l) => l[0].match(/^[-*] /gm)!.length,
  );
  if (lists.length > 1 && lists.every((n) => n === 3))
    out.push('every list has exactly three items');

  // One letter, one meaning within a module.
  const spoken = new Map<string, string>();
  for (const v of data.formulae.flatMap((f) => f.variables)) {
    const prior = spoken.get(v.symbol);
    if (prior && prior !== v.spoken) out.push(`symbol "${v.symbol}" has two spoken names`);
    spoken.set(v.symbol, v.spoken);
  }
  return out.map((e) => `${path}: ${e}`);
}

export function checkAll() {
  const { modules, errors } = readModules();
  return { modules, errors: [...errors, ...modules.flatMap(checkModule)] };
}
