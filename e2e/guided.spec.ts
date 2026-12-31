import { expect, test, type Page } from '@playwright/test';
import { url } from './pages';

/**
 * The forms that are filled in step by step.
 *
 * The questions come from the admin, so this walks the engine: a step at a
 * time, a question that appears, going back without losing anything, the
 * summary, and the same form as one long page where there is no script.
 */

const next = (page: Page, name = 'Dalje') => page.getByRole('button', { name }).click();

test.describe('step by step', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('an office is handed over from a phone', async ({ page }) => {
    await page.goto(url({ site: 'www', path: '/predaja-kancelarije' }));
    const form = page.locator('form', { has: page.locator('input[name="guided"]') });
    const choose = (name: string, value: string) =>
      form.locator('label', { has: page.locator(`[name="${name}"][value="${value}"]`) }).click();
    await expect(page.getByText('Korak 1 od 6')).toBeVisible();

    // Nothing chosen: the reader is told where, and stays.
    await next(page);
    await expect(form.getByText('Odgovorite na ovo pitanje.').first()).toBeVisible();
    await choose('q.razlog', 'penzija');
    await choose('q.kada', 'do-godinu');
    await next(page);
    await form.locator('[name="q.klijenti.preduzetnici"]').fill('30');
    await next(page);

    const behind = form.getByText('Kod koliko klijenata i otkad?');
    await expect(behind).toBeHidden();
    await choose('q.zaostalo', 'da');
    await expect(behind).toBeVisible();
    await form.locator('[name="q.zaostalo-koliko"]').fill('Dva, od maja');

    // Back, and a reload: what was chosen is still there.
    await next(page, 'Nazad');
    await expect(form.locator('[name="q.klijenti.preduzetnici"]')).toHaveValue('30');
    await page.reload();
    await expect(page.getByText('Vaši odgovori su sačuvani')).toBeVisible();
    await expect(form.locator('[name="q.razlog"][value="penzija"]')).toBeChecked();

    for (let step = 0; step < 4; step += 1) await next(page);
    await expect(page.getByRole('heading', { name: 'Kako da Vam odgovorimo' })).toBeVisible();
    await next(page);
    await expect(form.getByText('Unesite imejl adresu', { exact: false }).first()).toBeVisible();
    await form.locator('[name="name"]').fill('Probna Osoba');
    await form.locator('[name="email"]').fill('vodjeni-obrazac@example.com');
    await next(page);

    // The summary says it in the words of the form, before anything is sent.
    await expect(form.locator('dl')).toContainText('Odlazim u penziju');
    await expect(form.locator('dl')).toContainText('Preduzetnici: 30');
    await expect(form.locator('dl')).toContainText('Dva, od maja');
    await form.locator('[name="consent"]').check();
    await next(page, 'Pošalj');
    await expect(page.getByText('Primili smo Vaš upit za predaju kancelarije.')).toBeVisible();
  });
});

test.describe('without a script', () => {
  test.use({ javaScriptEnabled: false });

  test('the whole form is one page and can be sent', async ({ page }) => {
    await page.goto(url({ site: 'www', path: '/saradnja' }));
    const form = page.locator('form', { has: page.locator('input[name="guided"]') });
    await expect(form.getByText('Čime se bavi Vaša firma?')).toBeVisible();
    await expect(form.getByText('Šta očekujete od nas?')).toBeVisible();
    await form.locator('[name="q.cime-se-bavi"]').fill('Izrada sajtova');
    await form.locator('[name="q.nudite"]').fill('Popust za klijente');
    await form.locator('[name="name"]').fill('Probna Osoba');
    await form.locator('[name="email"]').fill('bez-skripte@example.com');
    await form.locator('[name="consent"]').check();

    // A form filled in in no time is not a person.
    await page.waitForTimeout(2500);
    // A question of several choices is missing: what was typed comes back.
    await form.getByRole('button', { name: 'Pošalj' }).click();
    await expect(form.getByText('Odgovorite na ovo pitanje.')).toBeVisible();
    await expect(form.locator('[name="q.nudite"]')).toHaveValue('Popust za klijente');
    await form.locator('[name="q.vrsta"][value="ponuda"]').check();
    await form.locator('[name="consent"]').check();
    await form.getByRole('button', { name: 'Pošalj' }).click();
    await expect(page.getByText('Primili smo Vaš predlog.')).toBeVisible();
  });
});

test('the questions are in English and in Cyrillic', async ({ page }) => {
  await page.goto(url({ site: 'www', path: '/en/handing-over-a-practice' }));
  await expect(page.getByText('Why are you handing the practice over?')).toBeVisible();
  await expect(page.getByText('Please do not write the names of your clients.')).toBeVisible();
  await page.goto(url({ site: 'www', path: '/predaja-kancelarije?pismo=cir' }));
  await expect(page.getByText('Због чега предајете канцеларију?')).toBeVisible();
  // The codes behind the words are not words.
  await expect(page.locator('[name="q.razlog"][value="penzija"]')).toHaveCount(1);
});
