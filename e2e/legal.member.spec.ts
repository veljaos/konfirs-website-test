import { expect, test } from '@playwright/test';
import { academy, api, findOne } from './academy';
import { url } from './pages';
import { haveAccount } from './sign-in';

const www = (path: string): string => url({ site: 'www', path });

test.skip(!haveAccount, 'Set E2E_PASSWORD and E2E_TOTP_SECRET to run the signed-in tests.');

interface Text {
  id: number;
  articles: { heading: string; text: string }[];
}

test('a confirmed text is a page of its own, and a draft is not', async ({ page }) => {
  const answer = await page.goto(www('/pravno/obrada-podataka-o-licnosti'));
  expect(answer?.status()).toBe(200);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Politika privatnosti');
  await expect(main.getByRole('heading', { name: /Koliko dugo čuvamo/ })).toBeVisible();
  // The table is a table, and the figures are the ones in the settings.
  await expect(main.getByRole('row', { name: /Upit koji nije postao posao/ })).toContainText(
    /\d+ mesec/,
  );
  // Nothing internal, and no name nobody filled in.
  const words = (await main.innerText()) + (await page.content());
  expect(words).not.toContain('{{');
  expect(words).not.toContain('PLACEHOLDER');
  expect(words).not.toContain('src/lib/');
  expect(words).not.toContain('PREDLOG');

  expect((await page.goto(www('/pravno/uslovi-partnerstva')))?.status()).toBe(404);
});

test('a version that applies is never changed, and the old one stays readable', async ({
  page,
}) => {
  await page.goto(academy('/kursevi'));
  const one = await findOne<Text>(
    page,
    'legalTexts',
    'where[document][equals]=kolacici&where[_status][equals]=published&sort=-id',
  );
  await expect(
    api(page, `/legalTexts/${String(one?.id)}`, {
      method: 'PATCH',
      data: { lead: 'Nešto sasvim drugo.' },
    }),
  ).rejects.toThrow(/već važi/);
  await expect(api(page, `/legalTexts/${String(one?.id)}`, { method: 'DELETE' })).rejects.toThrow(
    /ostaje/,
  );

  const day = new Date().toISOString().slice(0, 10);
  const version = await page.goto(www(`/pravno/kolacici/${day}`));
  expect([200, 404]).toContain(version?.status());
});

test('a complaint is confirmed at once, answered in writing, and kept', async ({ page }) => {
  await page.goto(www('/pravno/reklamacije'));
  const form = page.getByRole('main').locator('form').last();
  await form.locator('[name=name]').fill('Jelena Marković');
  await form.locator('[name=email]').fill('jelena@example.com');
  await form.locator('[name=what]').fill('Obuka Poreski postupak u praksi');
  await form.locator('[name=description]').fill('Druga lekcija se ne otvara ni posle dva dana.');
  const demand = form.locator('select[name=demand]');
  if (await demand.count()) await demand.selectOption({ index: 1 });
  else await form.locator('[name=demand]').first().check();
  // A form filled in in no time is not a person.
  await page.waitForTimeout(2000);
  await form.getByRole('button', { name: /Pošaljite/ }).click();
  await expect(page.getByText(/R-\d{4}-\d+/).first()).toBeVisible({ timeout: 20_000 });

  await page.goto(academy('/kursevi'));
  const kept = await findOne<{
    id: number;
    number: string;
    state: string;
    answerBy: string;
    solveBy: string;
  }>(page, 'complaints', 'where[email][equals]=jelena@example.com&sort=-createdAt');
  expect(kept?.state).toBe('received');
  const days = (from: string, to: string) =>
    Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
  expect(days(String(kept?.answerBy), String(kept?.solveBy))).toBe(7);

  // The law wants a proposal and a term with the answer, and so does this.
  const path = `/complaints/${String(kept?.id)}`;
  await expect(
    api(page, path, {
      method: 'PATCH',
      data: { decision: 'accepted', answer: 'U pravu ste.', sendAnswer: true },
    }),
  ).rejects.toThrow(/predlog i rok/);
  await api(page, path, {
    method: 'PATCH',
    data: {
      decision: 'accepted',
      answer: 'U pravu ste, lekcija je bila zaključana greškom.',
      proposal: 'Otvaramo lekciju i produžavamo pristup za sedam dana.',
      promisedBy: new Date(Date.now() + 2 * 86_400_000).toISOString(),
      sendAnswer: true,
    },
  });
  expect(
    (await findOne<{ state: string }>(page, 'complaints', `where[id][equals]=${String(kept?.id)}`))
      ?.state,
  ).toBe('answered');
  await expect(api(page, path, { method: 'DELETE' })).rejects.toThrow();
});
