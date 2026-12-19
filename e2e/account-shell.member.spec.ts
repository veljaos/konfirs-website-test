import { expect, test } from '@playwright/test';
import { haveAccount } from './sign-in';
import { url } from './pages';

/**
 * The signed-in shell on a phone.
 *
 * Three things were wrong and each of them is the kind that only shows at
 * 390 px: there was no top bar at all, so no way to sign out and no sight
 * of which account you were in; the bottom bar carried seven items in a
 * width that fits five, so every word was cut; and it covered the last
 * card's buttons, which is the failure that cannot be worked around,
 * because the thing under the bar cannot be tapped at all.
 */

test.skip(!haveAccount, 'Set E2E_PASSWORD and E2E_TOTP_SECRET to run the signed-in tests.');

test.use({ viewport: { width: 390, height: 844 } });

// Through the helper, not written out: the port is 3000 in CI and 3200 on
// a development machine, and a spec that spells one of them out passes in
// one place and fails in the other.
const ACCOUNT = url({ site: 'www', path: '/nalog' });

test('the phone shell has a top bar, five readable tabs, and covers nothing', async ({ page }) => {
  await page.goto(ACCOUNT);

  // The top bar: the way back to the site, and who this is.
  const header = page.locator('header').first();
  await expect(header).toBeVisible();
  const account = header.getByRole('button');
  await expect(account).toBeVisible();

  // Opening it offers the e-mail, the account and the way out.
  await account.click();
  const sheet = page.getByRole('dialog');
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole('button', { name: /Odjavite se/i })).toBeVisible();
  // Close it by the × and not by "the last button": the last button in
  // this sheet is "Odjavite se", so the test used to sign itself out and
  // then wait for tabs that a signed-out page does not have.
  await sheet.getByRole('button', { name: /Zatvori/i }).click();
  await expect(sheet).toBeHidden();

  // Five tabs, each one word, none of them cut off.
  const tabs = page.locator('nav[aria-label] >> xpath=//ul/li/a').filter({ hasText: /\S/ });
  const bar = page.locator('nav').last();
  const links = bar.locator('a');
  await expect(links).toHaveCount(5);
  for (const link of await links.all()) {
    const label = (await link.innerText()).trim();
    expect(label.split(/\s+/)).toHaveLength(1);
    const cut = await link.evaluate((element) => {
      const span = element.querySelector('span');
      return span ? span.scrollWidth > span.clientWidth + 1 : false;
    });
    expect(cut, `the tab "${label}" is cut off`).toBe(false);
  }
  expect(tabs).toBeTruthy();
});

test('nothing interactive hides under the bottom bar', async ({ page }) => {
  await page.goto(`${ACCOUNT}/obuke`);
  await page.waitForLoadState('networkidle');

  // All the way down, which is where the bar does its damage.
  await page.evaluate(() => {
    window.scrollTo(0, document.body.scrollHeight);
  });
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(600);

  const bar = page.locator('nav').last();
  const barBox = await bar.boundingBox();
  expect(barBox).not.toBeNull();
  const barTop = barBox?.y ?? 0;

  const inMain = page.locator('main a, main button');
  for (const element of await inMain.all()) {
    if (!(await element.isVisible())) continue;
    const box = await element.boundingBox();
    if (!box) continue;
    // Only what is inside the window at all: something further down the
    // page is not covered, it is simply not on the screen yet.
    if (box.y > 844) continue;
    const text = ((await element.innerText()) || '(bez teksta)').trim().slice(0, 40);
    expect(box.y + box.height, `"${text}" sits under the bottom bar`).toBeLessThanOrEqual(
      barTop + 1,
    );
  }
});
