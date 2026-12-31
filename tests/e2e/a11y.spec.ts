import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './guard';

// One of every page type, plus a widget lesson and a formula lesson.
const PAGES = [
  '/',
  '/topics/rag',
  '/topics/rag/naive-rag',
  '/topics/rag/retrieval-mechanics',
  '/topics/multi-agent/orchestration-patterns',
  '/topics/golden-dataset/enterprise-concerns',
  '/topics/golden-dataset/regression-gates',
  '/topics/rag/drill',
  '/topics/golden-dataset/formulas',
  '/glossary',
  '/profile',
  '/styleguide',
  '/about',
  '/no-such-sheet',
];

for (const theme of ['light', 'dark'] as const) {
  for (const path of PAGES) {
    test(`axe: ${path} (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await expect(page.locator('html')).toBeVisible();
      // Widgets and diagrams hydrate on visibility.
      for (const host of await page.locator('astro-island').all())
        await host.scrollIntoViewIfNeeded().catch(() => {});
      await page.waitForTimeout(400);
      const { violations } = await new AxeBuilder({ page }).analyze();
      const bad = violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map(
          (v) =>
            `${v.id}: ${v.nodes
              .slice(0, 4)
              .map((n) => n.target.join(' '))
              .join(' | ')}`,
        );
      expect(bad).toEqual([]);
    });
  }
}

test('every widget and drawing loads and passes axe', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('/');
  const paths = (await (await page.request.get('/search-index.json')).text()).match(
    /\/topics\/[a-z-]+\/[a-z0-9-]+/g,
  )!;
  const modules = [...new Set(paths)].filter(
    (p) => !p.endsWith('/drill') && !p.endsWith('/formulas'),
  );
  expect(modules.length).toBe(37);
  for (const path of modules) {
    await page.goto(path);
    for (const host of await page.locator('astro-island').all())
      await host.scrollIntoViewIfNeeded().catch(() => {});
    await page.waitForLoadState('networkidle');
    const { violations } = await new AxeBuilder({ page }).analyze();
    const bad = violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map(
        (v) =>
          `${path} ${v.id}: ${v.nodes
            .slice(0, 3)
            .map((n) => n.target.join(' '))
            .join(' | ')}`,
      );
    expect(bad).toEqual([]);
  }
});
