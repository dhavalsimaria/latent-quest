// Collects the CSP hashes Astro wrote into each page and keeps the header files in step.
//   node scripts/csp.mjs          write dist/_headers, fail if public/_headers or vercel.json is stale
//   node scripts/csp.mjs --write  also refresh public/_headers and vercel.json
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cspHeader, headersFile, vercelFile } from './headers.mjs';

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );

export function collect(dist = 'dist') {
  const script = new Set();
  const style = new Set();
  const pages = walk(dist).filter((f) => f.endsWith('.html'));
  for (const page of pages) {
    const html = readFileSync(page, 'utf8');
    const meta = html.match(/<meta http-equiv="content-security-policy" content="([^"]*)"/i);
    if (!meta) throw new Error(`No CSP meta tag in ${page}`);
    const content = meta[1].replaceAll('&#39;', "'");
    if (/unsafe-(inline|eval)/.test(content)) throw new Error(`Unsafe CSP source in ${page}`);
    for (const directive of content.split(';')) {
      const [name, ...values] = directive.trim().split(/\s+/);
      const into = name === 'script-src' ? script : name === 'style-src' ? style : null;
      for (const v of values) if (into && v.startsWith("'sha")) into.add(v);
    }
    // Inline style attributes are blocked by this policy, so their presence is a defect.
    if (/<[a-z][^>]*\sstyle="/i.test(html)) throw new Error(`Inline style attribute in ${page}`);
  }
  return { script: [...script].sort(), style: [...style].sort(), pages: pages.length };
}

export function expectedFiles() {
  const { script, style } = collect();
  const csp = cspHeader(script, style);
  return { 'public/_headers': headersFile(csp), 'vercel.json': vercelFile(csp) };
}

if (process.argv[1]?.endsWith('csp.mjs')) {
  const files = expectedFiles();
  writeFileSync('dist/_headers', files['public/_headers']);
  const stale = Object.entries(files).filter(
    ([path, body]) => !existsSync(path) || readFileSync(path, 'utf8') !== body,
  );
  if (process.argv.includes('--write')) {
    for (const [path, body] of stale) writeFileSync(path, body);
  } else if (stale.length) {
    console.error(`Stale: ${stale.map(([p]) => p).join(', ')}. Run: node scripts/csp.mjs --write`);
    process.exit(1);
  }
  console.log(`CSP headers in step with ${collect().pages} pages.`);
}
