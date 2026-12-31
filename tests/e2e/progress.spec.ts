import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { expect, test } from './guard';

const stored = (page: Page) => page.evaluate(() => localStorage.getItem('lq:progress:v1') ?? '');

/** BRIEF 13 item 4: dashboard, module, read, explore, pass, 1 of 12, reload. */
async function completeNaiveRag(page: Page) {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('link', { name: 'Begin with Naive RAG' }).click();
  await expect(page).toHaveURL(/\/topics\/rag\/naive-rag/);
  const next = page.getByTestId('next-step');
  await next.scrollIntoViewIfNeeded();
  for (let i = 0; i < 7; i++) await next.click();
  for (const id of [
    'problem',
    'mental-model',
    'diagram',
    'trade-offs',
    'failure-modes',
    'interview',
    'quiz',
  ]) {
    await page
      .locator(`#${id}`)
      .evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    // Let the observer report, then pass the five-second dwell.
    await page.waitForTimeout(100);
    await page.clock.runFor(5200);
    await expect.poll(() => stored(page)).toContain(`section:rag-01:${id}`);
  }
  for (const [n, answer] of [1, 2, 1, 0, 3].entries())
    await page.locator(`input[name="rag-01-q${n + 1}"][value="${answer}"]`).check();
  await page.getByRole('button', { name: 'Mark my answers' }).click();
  await expect(page.getByText('passed', { exact: true })).toBeVisible();
}

test('learner journey: module done, bar shows 1 of 12, survives reload', async ({ page }) => {
  await completeNaiveRag(page);
  await expect(page.getByTestId('topic-count')).toContainText(/1 of \d+/);
  await expect(page.getByText('Module complete').first()).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('topic-count')).toContainText(/1 of \d+/);
  await page.goto('/');
  await expect(page.getByTestId('topic-count').first()).toContainText(/1 of \d+/);
});

test('export then import round-trips progress', async ({ page }) => {
  await completeNaiveRag(page);
  const before = JSON.parse(await stored(page)) as { events: unknown[] };
  await page.goto('/profile');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export progress' }).click();
  const path = await (await download).path();
  const exported = JSON.parse(readFileSync(path, 'utf8')) as { xp: number };

  await page.getByRole('button', { name: 'Reset' }).click();
  await page.getByRole('button', { name: 'Erase everything' }).click();
  await expect(page.getByText('0 XP')).not.toHaveCount(0);

  await page.getByLabel('Choose a progress file to import').setInputFiles(path);
  await page.getByRole('button', { name: 'Replace my progress' }).click();
  await expect(page.getByText(`${exported.xp} XP`).first()).toBeVisible();
  expect(JSON.parse(await stored(page)).events).toEqual(before.events);
});

test('a tampered import cannot inflate anything and markup stays inert', async ({ page }) => {
  await page.goto('/profile');
  const evil = '<img src=x onerror="window.__pwned=1">';
  await page.getByLabel('Choose a progress file to import').setInputFiles({
    name: 'evil.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({
        app: 'latent-quest',
        v: 1,
        exportedAt: evil,
        xp: 999999,
        badges: [evil, 'polymath'],
        events: [],
      }),
    ),
  });
  await page.getByRole('button', { name: 'Replace my progress' }).click();
  await expect(page.getByText('0 XP').first()).toBeVisible();
  await expect(page.locator('img')).toHaveCount(0);
  expect(
    await page.evaluate(() => (window as unknown as { __pwned?: number }).__pwned),
  ).toBeUndefined();
});

test('oversized and non-JSON imports are refused', async ({ page }) => {
  await page.goto('/profile');
  const input = page.getByLabel('Choose a progress file to import');
  await input.setInputFiles({
    name: 'big.json',
    mimeType: 'application/json',
    buffer: Buffer.alloc(300 * 1024, 32),
  });
  await expect(page.getByText('over 256 KB')).toBeVisible();
  await input.setInputFiles({
    name: 'x.json',
    mimeType: 'application/json',
    buffer: Buffer.from('<script>'),
  });
  await expect(page.getByText('not JSON')).toBeVisible();
});

test('corrupt storage resets calmly and offers the old data', async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('once')) {
      sessionStorage.setItem('once', '1');
      localStorage.setItem('lq:progress:v1', '{"__proto__": <script>');
    }
  });
  await page.goto('/');
  await expect(page.getByRole('status').filter({ hasText: 'clean sheet' }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Download the unreadable data' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'A clean sheet' })).toBeVisible();
});

test('boss drill is locked until enough modules are done', async ({ page }) => {
  await page.goto('/topics/rag/drill');
  await expect(page.getByText('The drill opens after')).toBeVisible();
});
