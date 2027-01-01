import { expect, test } from './guard';

test('module reader: sections, diagram steps and text alternative', async ({ page }) => {
  await page.goto('/topics/rag/naive-rag');
  await expect(page.locator('h2')).toContainText(['The problem', 'Mental model', 'The drawing']);
  const next = page.getByTestId('next-step');
  await expect(next).toBeVisible();
  for (let i = 0; i < 7; i++) await next.click();
  await expect(next).toBeDisabled();
  await expect(page.locator('.flow-node[data-lit="true"]').first()).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('lq:progress:v1') ?? ''))
    .toContain('diagram:rag-01:rag-two-phase');
  await page.getByText('Read as text').click();
  await expect(page.getByText('Holds vector, chunk text and metadata').first()).toBeVisible();
});

test('diagram is keyboard operable', async ({ page }) => {
  await page.goto('/topics/rag/naive-rag');
  const node = page.locator('.react-flow__node[data-id="vdb"]');
  await node.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Vector database' })).toBeVisible();
  await page.keyboard.press('Escape');
  await node.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText('Step 1 of 7')).toBeVisible();
});

test('command palette jumps to a module', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Search' }).waitFor();
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox').fill('naive');
  await expect(page.getByRole('option').first()).toContainText('Naive RAG');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/naive-rag/);
});

test('unknown route is a 404 page', async ({ page, problems }) => {
  const res = await page.goto('/nope');
  expect(res!.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('not in the set');
  problems.splice(0, problems.length, ...problems.filter((p) => !p.includes('404')));
});
