import { expect, test } from '@playwright/test';
import { walk } from './walk';

/**
 * No Serbian on an English page.
 *
 * A field nobody translated falls back to Serbian, and so does a sentence
 * written into a component, so the only way to know is to read the pages.
 * Names stay as they are: of people, streets, institutions and forms.
 */
const SERBIAN =
  /[čćžšđ]|\b(je|se|su|za|od|sa|na|kako|koji|koja|koje|ili|ako|nije|može|samo|Vas|Vam|vrednost|firma|firme)\b/iu;

const NAMES =
  /Stanojević|Odžić|Orlović|Jovana Marković|Timočka|Vračar|Konfirs d\.o\.o\. Beograd|Račun|Poreska uprava|završni račun|matični broj|\(Paušal\)/iu;

test('an English page has no Serbian sentence on it', async ({ browser }) => {
  test.setTimeout(420_000);
  const pages = await walk(browser, { english: true });
  expect(pages.length).toBeGreaterThan(60);
  const left = pages.flatMap(({ site, path, texts }) =>
    texts
      .filter((text) => SERBIAN.test(text) && !NAMES.test(text))
      .map((text) => `${site} ${path}: ${text.slice(0, 120)}`),
  );
  expect(left).toEqual([]);
});
