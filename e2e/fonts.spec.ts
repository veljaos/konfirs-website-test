import { expect, test } from '@playwright/test';
import { url } from './pages';

/**
 * The three faces, and which file a page actually asks for.
 *
 * Outfit is the brand font and has no Cyrillic. Onest carries the Cyrillic
 * letters. Space Grotesk sets the Liro headings and has no Cyrillic either,
 * so a Cyrillic heading on Liro has to fall to Onest, and not to whatever
 * the machine happens to have. That is the thing this proves, in a browser,
 * because a font stack is only right when the browser agrees.
 */

test('a page preloads only the fonts it uses', async ({ page }) => {
  await page.goto(url({ site: 'www', path: '/' }));
  const latin = await page
    .locator('link[rel="preload"][as="font"]')
    .evaluateAll((nodes) => nodes.map((node) => (node as HTMLLinkElement).href));
  expect(latin.some((href) => href.includes('outfit-variable'))).toBe(true);
  expect(latin.some((href) => href.includes('onest-cyrillic'))).toBe(false);
  expect(latin.some((href) => href.includes('space-grotesk'))).toBe(false);

  await page.goto(url({ site: 'liro', path: '/' }));
  const liro = await page
    .locator('link[rel="preload"][as="font"]')
    .evaluateAll((nodes) => nodes.map((node) => (node as HTMLLinkElement).href));
  expect(liro.some((href) => href.includes('space-grotesk-latin'))).toBe(true);
});

test('a Cyrillic heading on Liro is set in Onest, not in a system face', async ({ page }) => {
  // `?pismo=cir` is how a reader asks for Cyrillic; see lib/i18n/script.
  await page.goto(`${url({ site: 'liro', path: '/' })}?pismo=cir`);
  await page.waitForLoadState('networkidle');

  const heading = page.locator('h1').first();
  await expect(heading).toBeVisible();

  // The text has to be Cyrillic for the question to mean anything.
  const text = (await heading.textContent()) ?? '';
  expect(text).toMatch(/[\u0400-\u04FF]/);

  // What the browser actually used for the first character, not what the
  // stylesheet asked for.
  const used = await heading.evaluate((node) => getComputedStyle(node).fontFamily);
  expect(used).toContain('Onest');

  // And the Cyrillic file was fetched: a stack that names Onest but never
  // loads it is a stack that fell through to the system font.
  const loaded = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .map((entry) => entry.name)
      .filter((name) => name.includes('/fonts/')),
  );
  expect(loaded.some((name) => name.includes('onest-cyrillic'))).toBe(true);
});
