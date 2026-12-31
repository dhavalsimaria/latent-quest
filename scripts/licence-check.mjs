// Permissive licences only (BRIEF 10A.7). Anything else needs a written exception.
import { existsSync, readFileSync } from 'node:fs';

const ALLOWED = new Set([
  'MIT',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'ISC',
  'OFL-1.1',
  '0BSD',
]);
const exceptions = JSON.parse(readFileSync('security/licence-exceptions.json', 'utf8'));
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));

const permitted = (expr) => {
  const clean = expr.replace(/[()]/g, '');
  if (clean.includes(' OR ')) return clean.split(' OR ').some(permitted);
  if (clean.includes(' AND ')) return clean.split(' AND ').every(permitted);
  return ALLOWED.has(clean.trim());
};

const bad = [];
let count = 0;
for (const [path, info] of Object.entries(lock.packages)) {
  // Skip the root and local workspace links: they are this repository's own files.
  if (!path.startsWith('node_modules/') || info.link) continue;
  const name = path.split('node_modules/').pop();
  const file = `${path}/package.json`;
  // Platform-specific optional packages may be absent: fall back to the lockfile entry.
  const pkg = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : info;
  const licence = typeof pkg.license === 'string' ? pkg.license : (info.license ?? 'UNKNOWN');
  count += 1;
  if (permitted(licence)) continue;
  const ex = exceptions[name];
  if (
    ex &&
    [ex.licence].flat().includes(licence) &&
    (!ex.devOnly || info.dev || info.optional || info.devOptional)
  )
    continue;
  bad.push(`${name}: ${licence}${info.dev ? ' (dev)' : ' (production)'}`);
}

if (bad.length) {
  console.error(`Licence check failed:\n  ${bad.join('\n  ')}`);
  process.exit(1);
}
console.log(
  `Licence check passed: ${count} packages, ${Object.keys(exceptions).length} documented exceptions.`,
);
