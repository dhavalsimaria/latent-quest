import { expect, test } from './guard';

test('no page scrolls sideways on a phone or tablet', async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto('/');
  const index = await (await page.request.get('/search-index.json')).text();
  const paths = new Set(index.match(/\/topics\/[a-z-]+\/[a-z0-9-]+/g));
  for (const p of ['/', '/topics/rag', '/glossary', '/profile', '/styleguide', '/about'])
    paths.add(p);
  paths.add('/topics/golden-dataset/formulas');
  const wide: string[] = [];
  for (const width of [390, 834]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of paths) {
      await page.goto(path);
      for (const island of await page.locator('astro-island').all())
        await island.scrollIntoViewIfNeeded().catch(() => {});
      await page.waitForLoadState('networkidle');
      const extra = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth <= limit) return null;
        // The first element past the edge that no scrolling box contains.
        const contained = (el: Element) => {
          for (let a = el.parentElement; a && a !== document.body; a = a.parentElement)
            if (getComputedStyle(a).overflowX !== 'visible') return true;
          return false;
        };
        const worst = [...document.querySelectorAll('body *')].find(
          (el) => el.getBoundingClientRect().right > limit + 1 && !contained(el),
        );
        return `${document.documentElement.scrollWidth} ${worst?.tagName}.${worst?.getAttribute('class')}`;
      });
      if (extra) wide.push(`${width} ${path}: ${extra}`);
    }
  }
  expect(wide).toEqual([]);
});

test('dialogs stay closed until asked for', async ({ page }) => {
  for (const path of ['/', '/topics/golden-dataset/formulas']) {
    await page.goto(path);
    await expect(page.locator('dialog').first()).toBeAttached();
    for (const dialog of await page.locator('dialog').all()) await expect(dialog).toBeHidden();
  }
});
