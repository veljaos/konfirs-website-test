import { expect, test, type Page } from '@playwright/test';
import { url } from './pages';

/**
 * "Za uraditi" as Veljko uses it: a row is there, goes to another day and
 * comes back, and his own duty is finished with one button. What makes a row
 * appear and close is proved for every kind by `pnpm check:todo`.
 */
const admin = (path: string) => url({ site: 'akademija', path });

/** From the page: only the browser knows where `*.localhost` is. */
const send = (page: Page, path: string, body: unknown): Promise<number> =>
  page.evaluate(
    async ([to, what]) => {
      const answer = await fetch(String(to), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(what),
      });
      return answer.status;
    },
    [path, body],
  );

test('a duty is written down, postponed, brought back and finished', async ({ page }) => {
  const title = `Proba obaveze ${String(Date.now())}`;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Belgrade' }).format(
    new Date(),
  );
  await page.goto(admin('/admin'));
  expect(
    await send(page, '/api/tasks', { title, due: `${today}T00:00:00.000Z`, repeat: 'once' }),
  ).toBe(201);

  await page.reload();
  const list = page.getByRole('region', { name: 'Za uraditi' });
  const row = list.getByRole('listitem').filter({ hasText: title });
  await expect(row).toContainText('Danas');
  // The list is the first thing on the page.
  await expect(page.locator('h1, h2').first()).toHaveText('Za uraditi');

  await row.getByRole('button', { name: `Još: ${title}` }).click();
  await row.getByRole('button', { name: 'Odložite' }).click();
  await expect(list.getByText(/^Odloženo \(\d+\)$/)).toBeVisible();
  await expect(row).toBeHidden();

  await list.getByText(/^Odloženo \(\d+\)$/).click();
  await expect(row).toContainText('Odloženo do');
  await row.getByRole('button', { name: `Još: ${title}` }).click();
  await row.getByRole('button', { name: 'Vratite na listu' }).click();
  await expect(row).toContainText('Danas');

  await row.getByRole('button', { name: `Još: ${title}` }).click();
  await row.getByRole('button', { name: 'Završeno' }).click();
  await expect(row).toHaveCount(0);
});

test('a stranger can do nothing with the list', async ({ browser }) => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const page = await context.newPage();
  await page.goto(admin('/kursevi'));
  expect(await send(page, '/api/za-uraditi', { action: 'done', key: 'unread' })).toBe(404);
  await context.close();
});
