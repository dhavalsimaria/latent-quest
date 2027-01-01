// Captures every page type at three widths in both themes into docs/screenshots/.
//   node scripts/screenshots.mjs [name ...]     (needs a built dist/)
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const PAGES = {
  dashboard: '/',
  topic: '/topics/rag',
  reader: '/topics/rag/naive-rag',
  widget: '/topics/rag/retrieval-mechanics',
  lesson: '/topics/golden-dataset/regression-gates',
  glossary: '/glossary',
  profile: '/profile',
  styleguide: '/styleguide',
  drill: '/topics/rag/drill',
  formulas: '/topics/golden-dataset/formulas',
  about: '/about',
  notfound: '/no-such-sheet',
};
const only = process.argv.slice(2);
const WIDTHS = [390, 834, 1440];
const PORT = 4399;
const base = `http://127.0.0.1:${PORT}`;
const server = spawn('node', ['scripts/serve.mjs'], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: 'pipe',
});
await new Promise((r) => server.stdout.once('data', r));
mkdirSync('docs/screenshots', { recursive: true });

// A returning learner, so progress states are visible in the captures.
const t = Date.now() - 3600_000;
const d = new Date(t).toISOString().slice(0, 10);
const ev = (id, extra = {}) => ({ id, t, d, ...extra });
const sections = [
  'problem',
  'mental-model',
  'diagram',
  'trade-offs',
  'failure-modes',
  'interview',
  'quiz',
];
const seed = {
  v: 1,
  events: [
    ...sections.map((s) => ev(`section:rag-01:${s}`)),
    ev('diagram:rag-01:rag-two-phase'),
    ...[1, 2, 3, 4, 5].map((n) => ev(`quiz:rag-01:q${n}`, { ok: true })),
    ev('quiz:rag-01:pass'),
    ev('quiz:rag-01:perfect'),
    ev('section:rag-02:problem'),
  ],
};

const browser = await chromium.launch();
for (const theme of ['light', 'dark']) {
  for (const width of WIDTHS) {
    const context = await browser.newContext({
      viewport: { width, height: width === 390 ? 844 : 900 },
      colorScheme: theme,
      reducedMotion: 'reduce',
    });
    await context.addInitScript(
      (s) => localStorage.setItem('lq:progress:v1', s),
      JSON.stringify(seed),
    );
    const page = await context.newPage();
    for (const [name, path] of Object.entries(PAGES)) {
      if (only.length && !only.includes(name)) continue;
      await page.goto(base + path, { waitUntil: 'networkidle' });
      if (name === 'reader') {
        const next = page.getByTestId('next-step');
        await next.scrollIntoViewIfNeeded();
        for (let i = 0; i < 4; i++) await next.click();
        await page.waitForTimeout(400);
        const rail = (hidden) =>
          page.evaluate((h) => (document.querySelector('.progress-rail').hidden = h), hidden);
        await rail(true);
        await page
          .locator('#diagram')
          .screenshot({ path: `docs/screenshots/reader-diagram-${width}-${theme}.png` });
        await rail(false);
        await page.evaluate(() => window.scrollTo(0, 0));
      }
      await page.waitForTimeout(250);
      await page.screenshot({
        path: `docs/screenshots/${name}-${width}-${theme}.png`,
        fullPage: true,
      });
    }
    await context.close();
  }
}
await browser.close();
server.kill();
console.log('Screenshots written to docs/screenshots/');
