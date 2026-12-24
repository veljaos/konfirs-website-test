import { expect, test } from '@playwright/test';
import { SCRIPT_COOKIE } from '../src/lib/i18n/locales';
import { walk } from './walk';

/**
 * No page moves sideways on a phone.
 *
 * In all three versions, because the words are what makes a button too
 * wide: the Cyrillic and the English of one label were, and the Latin that
 * the page was drawn with was not.
 */
const VERSIONS = [
  { name: 'latinica', options: {} },
  { name: 'ćirilica', options: { cookies: [{ name: SCRIPT_COOKIE, value: 'cir' }] } },
  { name: 'engleski', options: { english: true } },
];

for (const { name, options } of VERSIONS) {
  test(`nothing is wider than the window at 390 px (${name})`, async ({ browser }) => {
    test.setTimeout(240_000);
    const pages = await walk(browser, { ...options, width: 390, tabs: 4 });
    expect(pages.length).toBeGreaterThan(10);
    expect(
      pages
        .filter((page) => page.wide.length)
        .map((page) => `${page.site}:${page.path}  ${page.wide.join(' | ')}`),
    ).toEqual([]);
  });
}
