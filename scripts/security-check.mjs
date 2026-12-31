// npm run security:check (BRIEF 10A). Runs every step, then exits non-zero if any failed.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { HEADERS, CSP_BASE } from './headers.mjs';

const run = (cmd, args) => spawnSync(cmd, args, { stdio: 'inherit' }).status === 0;
const results = [];
const step = (name, fn) => {
  console.log(`\n== ${name}`);
  let ok;
  try {
    ok = fn();
  } catch (e) {
    console.error(e.message);
    ok = false;
  }
  results.push([name, ok]);
};

step('security lint', () => run('npx', ['--no-install', 'eslint', '.', '--max-warnings', '0']));
step('npm audit', () => run('npm', ['audit', '--audit-level=high']));
step('licences', () => run('node', ['scripts/licence-check.mjs']));
step('secret scan', () =>
  run('npx', ['--no-install', 'secretlint', '**/*', '.github/**/*', '.githooks/*']),
);
step('headers and CSP', () => {
  if (!existsSync('dist') && !run('npm', ['run', 'build'])) return false;
  const headers = readFileSync('public/_headers', 'utf8');
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const sent = Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value]));
  const missing = [];
  for (const [k, v] of Object.entries(HEADERS)) {
    if (!headers.includes(`${k}: ${v}`)) missing.push(`_headers: ${k}`);
    if (sent[k] !== v) missing.push(`vercel.json: ${k}`);
  }
  const directives = [
    ...Object.entries(CSP_BASE).map(([k, v]) => [k, ...v].join(' ')),
    "script-src 'self'",
    "style-src 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ];
  for (const d of directives) {
    if (!headers.includes(d)) missing.push(`_headers CSP: ${d}`);
    if (!sent['Content-Security-Policy']?.includes(d)) missing.push(`vercel.json CSP: ${d}`);
  }
  if (/unsafe-(inline|eval)/.test(headers + JSON.stringify(vercel)))
    missing.push('unsafe-* source');
  if (missing.length) {
    console.error(`Missing:\n  ${missing.join('\n  ')}`);
    return false;
  }
  return run('node', ['scripts/csp.mjs']);
});
step('HTML sinks', () => run('node', ['scripts/sink-check.mjs']));
step('CI hardening', () => {
  const problems = [];
  for (const f of readdirSync('.github/workflows')) {
    const y = readFileSync(`.github/workflows/${f}`, 'utf8');
    if (y.includes('pull_request_target')) problems.push(`${f}: pull_request_target`);
    if (!/^permissions:\n {2}contents: read$/m.test(y)) problems.push(`${f}: default permissions`);
    for (const m of y.matchAll(/uses:\s*([^\s#]+)/g))
      if (!/@[0-9a-f]{40}$/.test(m[1])) problems.push(`${f}: unpinned action ${m[1]}`);
  }
  if (!existsSync('public/.well-known/security.txt')) problems.push('security.txt missing');
  problems.forEach((p) => console.error(p));
  return problems.length === 0;
});

console.log('\n== summary');
for (const [name, ok] of results) console.log(`${ok ? 'pass' : 'FAIL'}  ${name}`);
process.exit(results.every(([, ok]) => ok) ? 0 : 1);
