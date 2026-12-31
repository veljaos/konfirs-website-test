import { expect, test } from '@playwright/test';
import messages from '../messages/sr.json' with { type: 'json' };
import { walk } from './walk';

/**
 * Every full date on the site is written `DD.MM.YYYY.`
 *
 * In both languages, with the zeros, without spaces and with the last dot.
 * The walk opens every page and looks for a date written any other way. A
 * day without its year is a sentence ("31. decembra") and is left alone, and
 * so is an address, where a date stays `2026-12-01`.
 */
const MONTHS = [
  'januara?|februara?|marta?|aprila?|maja?|juna?|jula?|avgusta?|septembra?|septembar|oktobra?',
  'oktobar|novembra?|novembar|decembra?|decembar',
  'јануара?|фебруара?|марта?|априла?|маја?|јуна?|јула?|августа?|септембра|септембар|октобра',
  'октобар|новембра|новембар|децембра|децембар',
  'January|February|March|April|May|June|July|August|September|October|November|December',
].join('|');

const OTHER_WAYS = [
  /\b\d{4}-\d{2}-\d{2}\b/,
  /\b\d{1,2}\/\d{1,2}\/\d{4}\b/,
  new RegExp(`\\b\\d{1,2}(?:\\.|st|nd|rd|th)? (?:${MONTHS}),? \\d{4}`, 'i'),
  new RegExp(`(?:${MONTHS}) \\d{1,2}(?:st|nd|rd|th)?,? \\d{4}`, 'i'),
  /(?<![\d.])\d{1,2}\.\s*\d{1,2}\.\s*\d{4}(?!\d)/,
];
const THE_WAY = /(?<![\d.])\d{2}\.\d{2}\.\d{4}\./g;

/** `calc.severance.years`, where the reader should see "Pune godine". */
const RAW_KEY = new RegExp(`^(?:${Object.keys(messages).join('|')})(?:\\.[\\w-]+)+$`);

for (const english of [false, true]) {
  test(`every full date is DD.MM.YYYY. (${english ? 'engleski' : 'srpski'})`, async ({
    browser,
  }) => {
    test.setTimeout(180_000);
    const pages = await walk(browser, { english, tabs: 4 });
    expect(pages.length).toBeGreaterThan(english ? 10 : 100);

    const wrong: string[] = [];
    for (const page of pages) {
      for (const text of page.texts) {
        // A label with no text in the catalogue prints its own name.
        if (RAW_KEY.test(text.trim())) wrong.push(`${page.site}:${page.path}  ${text}`);
        const left = text.replace(/\S*[?&=/]\S*\d{4}-\d{2}-\d{2}\S*/g, ' ').replace(THE_WAY, ' ');
        if (OTHER_WAYS.some((one) => one.test(left))) {
          wrong.push(`${page.site}:${page.path}  ${text.trim().slice(0, 120)}`);
        }
      }
    }
    expect(wrong).toEqual([]);
  });
}

test('the date field takes a day as it is typed, and hands on the ISO form', async ({ page }) => {
  await page.goto('/srednji-kurs');
  const field = page.getByLabel(/datum|dan/i).first();
  await field.fill('1.12.2026');
  await field.blur();
  await expect(field).toHaveValue('01.12.2026.');
  await expect(page.locator('input[name="datum"]')).toHaveValue('2026-12-01');

  // The calendar, by keyboard: one week back from the first of December.
  await page.getByRole('button', { name: 'Otvorite kalendar' }).click();
  const calendar = page.getByRole('dialog', { name: 'Kalendar' });
  await expect(calendar.getByRole('columnheader').first()).toHaveText('pon');
  await expect(calendar.getByRole('button', { name: '01.12.2026.' })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(calendar.getByRole('button', { name: '24.11.2026.' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(calendar).toBeHidden();
  await expect(field).toHaveValue('24.11.2026.');
  await page.getByRole('button', { name: 'Prikažite' }).click();
  await expect(page).toHaveURL(/datum=2026-11-24/);
});
