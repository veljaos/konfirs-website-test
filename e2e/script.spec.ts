import { expect, test } from '@playwright/test';
import { SCRIPT_COOKIE } from '../src/lib/i18n/locales';
import { LATIN_IN_SERBIAN, PLAN_NAMES } from '../src/lib/names';
import { walk } from './walk';

/**
 * The whole site in Cyrillic, with nothing left in Latin that is not a name.
 *
 * The conversion happens in one place for the catalogue and in one for what
 * comes out of the database, and a card built past both of them stays
 * Latin. On a page of Cyrillic that is easy to see and easy not to look at,
 * so every page is read here.
 */
test('in Cyrillic no page has a Serbian word left in Latin', async ({ browser }) => {
  test.setTimeout(6 * 60 * 1000);
  const pages = await walk(browser, { cookies: [{ name: SCRIPT_COOKIE, value: 'cir' }] });
  expect(pages.length).toBeGreaterThan(100);

  const wrong: string[] = [];
  const plans = new RegExp(PLAN_NAMES.map((one) => one.source).join('|'), 'g');
  for (const page of pages) {
    for (const text of page.texts) {
      const left = LATIN_IN_SERBIAN.reduce((rest, name) => rest.replaceAll(name, ' '), text)
        .replace(plans, ' ')
        // The parameters of the feeds are typed as they are: `bom=1`.
        .replace(/\b\w+=\S*|razdvojnik|decimala|zaglavlje|bom\b/g, ' ')
        // An address of any kind is not a word.
        .replace(/KA-[0-9A-Z-]+|\S+@\S+|https?:\/\/\S+|(?:[\w-]+\.)+(?:com|rs|net|org)\S*/g, ' ');
      const word = /[A-Za-zČĆŽŠĐčćžšđ]{3,}/.exec(left);
      if (word) wrong.push(`${page.site}:${page.path}  ${text.slice(0, 110)}`);
    }
  }
  expect([...new Set(wrong)]).toEqual([]);
});
