import { readdirSync } from 'node:fs';
import { expect, test } from './guard';

const modules = ['rag', 'multi-agent', 'golden-dataset'].flatMap((topic) =>
  readdirSync(`src/content/modules/${topic}`).map(
    (f) => `/topics/${topic}/${f.replace(/^\d+-|\.mdx$/g, '')}`,
  ),
);

test('chart text on a phone is neither clipped nor collided with', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const faults: string[] = [];
  for (const path of modules) {
    await page.goto(path);
    // Islands render on visibility.
    for (const island of await page.locator('astro-island').all())
      await island.scrollIntoViewIfNeeded();
    await page.waitForLoadState('networkidle');
    faults.push(
      ...(await page.evaluate((where) => {
        const found: string[] = [];
        const meet = (a: DOMRect, b: DOMRect) =>
          Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
          Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4;
        for (const svg of document.querySelectorAll('svg.chart')) {
          const frame = svg.getBoundingClientRect();
          const texts = [...svg.querySelectorAll('text')];
          const bars = [...svg.querySelectorAll('rect.bar-a, rect.bar-b, rect.hot')];
          texts.forEach((t, i) => {
            const box = t.getBoundingClientRect();
            const say = (what: string) => found.push(`${where}: "${t.textContent}" ${what}`);
            if (box.left < frame.left - 1 || box.right > frame.right + 1) say('is clipped');
            if (texts.slice(i + 1).some((o) => meet(box, o.getBoundingClientRect())))
              say('meets other text');
            const crosses = (r: DOMRect) =>
              meet(box, r) && !(box.left >= r.left && box.right <= r.right);
            if (bars.some((b) => crosses(b.getBoundingClientRect()))) say('meets a bar');
          });
        }
        return found;
      }, path)),
    );
  }
  expect(faults).toEqual([]);
});
