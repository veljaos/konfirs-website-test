import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ENGLISH_CHROME, englishWords } from '../../../scripts/seed/chrome-en';

/**
 * Every link in a menu or a footer has its own English word.
 *
 * The words were once laid down by position. Rows were added in Serbian and
 * not in English, so the English footer read "Consulting" over the link for
 * closing a company, and nobody who writes in Serbian saw it.
 */
const source = fs.readFileSync(
  path.resolve(__dirname, '../../../scripts/seed/settings.ts'),
  'utf8',
);

const links: { site: string; href: string }[] = [];
let site = '';
for (const one of source.matchAll(
  /site: '(\w+)'|primaryCta: \{[^}]*\}|label: '[^']*',\s*href: '([^']*)'/g,
)) {
  if (one[1]) site = one[1];
  else if (one[2]) links.push({ site, href: one[2] });
}

describe('the English frame', () => {
  it('names every link the Serbian one has', () => {
    expect(links.length).toBeGreaterThan(40);
    const missing = links.filter((link) => {
      const english = ENGLISH_CHROME.find((entry) => entry.site === link.site);
      return !english || !englishWords(english).has(link.href);
    });
    expect(missing).toEqual([]);
  });
});
