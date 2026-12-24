import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { haveAccount } from './sign-in';
import { url } from './pages';

/**
 * A document that waits to be read, and the form it will have.
 *
 * The four employer's documents are drafts: nobody but the staff may see the
 * page, make the file or find the address. The staff see it as it will be,
 * so that whoever reads the text reads it in its own place.
 */

const page_ = (slug: string) => url({ site: 'www', path: `/dokumenti/${slug}` });

test('a draft document is not there for a visitor', async ({ browser }) => {
  const visitor = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const page = await visitor.newPage();
  for (const slug of [
    'ugovor-o-radu',
    'resenje-o-godisnjem-odmoru',
    'putni-nalog',
    'sporazum-o-prestanku-radnog-odnosa',
  ]) {
    expect((await page.goto(page_(slug)))?.status(), slug).toBe(404);
  }
  // Asked from the page, because only the browser knows the test hosts.
  await page.goto(page_('odluka-o-popisu'));
  const map = await page.evaluate(async () => (await fetch('/sitemap.xml')).text());
  expect(map).toContain('/kalkulatori/otpremnina');
  expect(map).not.toContain('/dokumenti/putni-nalog');
  await visitor.close();
});

test('the form warns, asks only what is needed, and shows the paper', async ({ page, browser }) => {
  test.skip(!haveAccount, 'Set E2E_PASSWORD and E2E_TOTP_SECRET to run the signed-in tests.');

  // Through the address the admin's preview uses, which turns drafts on.
  const query = 'collection=documents&site=www&locale=sr&slug=putni-nalog';
  // Asked rather than followed: a production build sends the editor on to the
  // real konfirs.com, which is right for an editor and nowhere for a test.
  await page.goto(page_('odluka-o-popisu'));
  await page.evaluate(
    async (to) => void (await fetch(to, { redirect: 'manual' })),
    `/api/preview?${query}&tu=1`,
  );
  await page.goto(page_('putni-nalog'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Putni nalog');

  const plate = page.getByLabel(/Registarska oznaka/);
  await expect(plate).toHaveCount(0);
  await page.getByLabel(/Prevozno sredstvo/).selectOption('Službeno vozilo');
  await expect(plate).toBeVisible();

  await page.getByLabel(/Odredište/).fill('Niš');
  await page.getByLabel(/Dan polaska/).fill('2027-01-19');
  await page.getByLabel(/Dan povratka/).fill('2027-01-18');
  await expect(page.getByText('Povratak je pre polaska.').first()).toBeVisible();

  // A wrong amount is marked as it is typed, and it is where the reader is
  // taken when everything else is in order or not.
  const daily = page.getByLabel(/Dnevnica/);
  await daily.fill('tri hiljade');
  await expect(daily).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText(/Upišite iznos ciframa/)).toBeVisible();
  await page.getByRole('button', { name: /preuzmite/i }).click();
  await expect(page.getByLabel(/Naziv Vaše firme/)).toBeFocused();
  await expect(page.getByText('Ovo polje mora da se popuni.').first()).toBeVisible();
  await daily.fill('3.000');
  await expect(daily).not.toHaveAttribute('aria-invalid', 'true');

  const paper = page.getByRole('group', { name: 'Pregled' });
  await expect(paper).toContainText('Odredište: Niš.');
  await expect(paper).toContainText('Polazak: 19.01.2027.');

  const found = await new AxeBuilder({ page }).include('main').analyze();
  expect(found.violations.map((one) => `${one.id}: ${one.nodes[0]?.target.join(' ')}`)).toEqual([]);

  // The file itself is as closed as the page. The number is in the answer
  // the staff's own form would post to.
  for (const one of await page.locator('[id^="doc-"][required]').all()) {
    if (await one.inputValue()) continue;
    if ((await one.evaluate((node) => node.tagName)) === 'SELECT') {
      await one.selectOption({ index: 1 });
    } else await one.fill('Primer');
  }
  const wanted = page.waitForRequest((request) => request.url().includes('/api/dokumenti/'));
  await page.getByRole('button', { name: /preuzmite/i }).click();
  const address = (await wanted).url();
  const visitor = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const outside = await visitor.newPage();
  await outside.goto(page_('odluka-o-popisu'));
  const refused = await outside.evaluate(
    async (to) => (await fetch(to, { method: 'POST', body: new FormData() })).status,
    new URL(address).pathname,
  );
  expect(refused).toBe(404);
  await visitor.close();
});
