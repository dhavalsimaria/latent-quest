// Belt to ESLint's braces: a text search for HTML injection sinks in shipped source.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SINKS =
  /dangerouslySetInnerHTML|\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML|set:html|\beval\s*\(|new Function\b|document\.write|createContextualFragment|srcdoc/;
const allow = JSON.parse(readFileSync('security/sink-allowlist.json', 'utf8'));

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );

const hits = [...walk('src'), ...walk('public')]
  .filter((f) => /\.(ts|tsx|js|mjs|astro|mdx|html)$/.test(f))
  .filter((f) => !allow.some((a) => a.file === f && a.reason))
  .flatMap((f) =>
    readFileSync(f, 'utf8')
      .split('\n')
      .flatMap((line, i) => {
        // Lesson text may name a sink inside inline code or a fenced block; that renders as text.
        const text = f.endsWith('.mdx') ? line.replace(/`[^`]*`/g, '') : line;
        return SINKS.test(text) ? [`${f}:${i + 1}: ${line.trim()}`] : [];
      }),
  );

if (hits.length) {
  console.error(`HTML injection sinks outside the allowlist:\n  ${hits.join('\n  ')}`);
  process.exit(1);
}
console.log(`Sink check passed (${allow.length} allowlisted files).`);
