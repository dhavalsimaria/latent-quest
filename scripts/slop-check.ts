// npm run slop:check (BRIEF 3A): the measurable half of "no AI slop".
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const PHRASES = [
  'unlock',
  'unlocks',
  'unleash',
  'elevate',
  'supercharge',
  'seamless',
  'seamlessly',
  'delve',
  'embark',
  'journey',
  'game-changer',
  'cutting-edge',
  'revolutionize',
  'revolutionise',
  'harness',
  "in today's fast-paced world",
  "it's important to note",
  'it is important to note',
  'dive deep',
  'deep dive',
  'tapestry',
  'realm',
  'robust',
  'leverage',
  'leverages',
  'leveraging',
  'lorem ipsum',
];
const PATTERNS: [string, RegExp][] = [
  [
    'gradient utility',
    /\b(bg-gradient-|bg-linear-|bg-radial-|bg-conic-)|\b(linear|radial|conic)-gradient\(/,
  ],
  ['backdrop blur', /backdrop-(blur|filter)/],
  ['emoji', /\p{Emoji_Presentation}|\uFE0F|✨/u],
  [
    'colour literal outside tokens',
    /(?<![&\w])#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3}(?:[0-9a-fA-F]{2})?)?\b|\b(?:rgb|hsl|oklch|oklab)a?\(/,
  ],
  ['heavy shadow', /\bshadow-(lg|xl|2xl)\b|drop-shadow/],
  ['rounded-2xl', /rounded-(2xl|3xl)/],
  ['Inter font', /['"]Inter['"]/],
];
const TOKEN_FILES = new Set(['src/config/site.ts']);

interface Allow {
  file: string;
  rule: string;
  match: string;
  reason: string;
}
const allow = JSON.parse(readFileSync('security/slop-allowlist.json', 'utf8')) as Allow[];

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = PHRASES.map(
  (p) => [p, new RegExp(`(?<![\\w-])${escape(p)}(?![\\w-])`, 'i')] as const,
);

const hits: string[] = [];
for (const file of walk('src')) {
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      const found: [string, string][] = [];
      const plain = line.replace(/’/g, "'");
      for (const [phrase, re] of words) if (re.test(plain)) found.push(['banned phrase', phrase]);
      for (const [rule, re] of PATTERNS) {
        if (rule === 'colour literal outside tokens' && TOKEN_FILES.has(file)) continue;
        // In lesson text "#123" is a reference, not a colour.
        if (rule === 'colour literal outside tokens' && file.endsWith('.mdx')) continue;
        const m = re.exec(line);
        if (m) found.push([rule, m[0]]);
      }
      for (const [rule, match] of found)
        if (
          !allow.some(
            (a) => a.file === file && a.rule === rule && a.reason && line.includes(a.match),
          )
        )
          hits.push(`${file}:${i + 1}: ${rule}: ${match}`);
    });
}

if (hits.length) {
  console.error(`slop:check failed (${hits.length}):\n  ${hits.join('\n  ')}`);
  process.exit(1);
}
console.log(`slop:check passed (${allow.length} allowlisted lines, each with a reason).`);
