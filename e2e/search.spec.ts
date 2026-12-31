import { expect, test } from '@playwright/test';
import { direct, url } from './pages';

/**
 * The results page: what it opens with, how much it shows, and what it says
 * when the answer is near the question and when there is none.
 */
const search = (term: string) =>
  url({ site: 'www', path: `/pretraga?q=${encodeURIComponent(term)}` });

test('opens with the results and nothing over them', async ({ page }) => {
  await page.goto(search('amortizacija'));
  await expect(page.locator('#rezultat-1')).toBeVisible();
  // Long enough for the suggestions to have come, had they been asked for.
  await page.waitForTimeout(800);
  await expect(page.locator('#q')).not.toBeFocused();
  await expect(page.getByRole('listbox')).toHaveCount(0);

  await page.locator('#q').fill('amortiza');
  await expect(page.getByRole('listbox')).toBeVisible();
});

test('shows ten at most, and the rest when asked', async ({ page }) => {
  await page.goto(search('storniranje e fakture rok'));
  const rows = page.locator('[id^="rezultat-"]');
  await expect(rows).toHaveCount(10);
  await page.getByRole('link', { name: /Prikažite još/ }).click();
  await expect(rows.nth(10)).toBeVisible();
});

test('says when it is only near the question, and when there is nothing', async ({ page }) => {
  await page.goto(search('putno osiguranje'));
  await expect(page.getByRole('heading', { name: 'Možda pomaže' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Pošaljite pitanje' })).toBeVisible();

  await page.goto(search('recept za sarmu'));
  await expect(page.getByText('Nemamo tekst baš o tome.')).toBeVisible();
  await expect(page.getByText('Da li ste mislili')).toHaveCount(0);
});

test('"kako da otvorim firmu" is about starting a firm', async ({ page, request }) => {
  await page.goto(search('kako da otvorim firmu'));
  await expect(page.locator('#rezultat-1')).toContainText('Osnivanje firme');

  const suggest = direct({
    site: 'www',
    path: `/api/pretraga/predlog?q=${encodeURIComponent('kako da otvorim firmu')}&locale=sr`,
  });
  const answer = await request.get(suggest.url, { headers: suggest.headers });
  const { hits } = (await answer.json()) as { hits: { path: string }[] };
  expect(hits[0]?.path).toBe('/osnivanje-firme');
});
