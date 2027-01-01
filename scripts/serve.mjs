// Serves dist/ with the header rules from dist/_headers, so tests meet the production policy.
// One exception, because this is plain http on loopback: see local-policy.mjs.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { forLoopbackHtml, forLoopbackPolicy } from './local-policy.mjs';

const root = resolve('dist');
const port = Number(process.env.PORT ?? 4321);
const headers = readFileSync(join(root, '_headers'), 'utf8')
  .split('\n')
  .filter((l) => l.startsWith('  '))
  .map((l) => [l.slice(2, l.indexOf(':')), l.slice(l.indexOf(':') + 2)])
  .map(([k, v]) => [k, k === 'Content-Security-Policy' ? forLoopbackPolicy(v) : v]);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

const resolveFile = (path) => {
  const file = resolve(join(root, path));
  if (file !== root && !file.startsWith(root + sep)) return null;
  for (const candidate of [file, join(file, 'index.html')])
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  return null;
};

createServer((req, res) => {
  let path;
  try {
    path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
  } catch {
    path = '/404.html';
  }
  const found = resolveFile(path);
  const file = found ?? join(root, '404.html');
  for (const [k, v] of headers) res.setHeader(k, v);
  res.writeHead(found ? 200 : 404, {
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
  });
  if (extname(file) === '.html') res.end(forLoopbackHtml(readFileSync(file, 'utf8')));
  else createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
