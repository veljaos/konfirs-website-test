import { describe, expect, it } from 'vitest';
import { SEARCH_WORDS, wordsFor } from '../../../../scripts/seed/search-words';
import { DESCRIPTION_MAX, DESCRIPTION_MIN, TITLE_MAX, withYear, YEAR_MARK } from '../words';
import { SITES, type SiteKey } from '@/lib/site';

const lines = SEARCH_WORDS.flatMap((one) => [
  { ...one, language: 'sr' },
  ...(one.en ? [{ ...one, ...one.en, language: 'en' }] : []),
]).map((one) => ({ ...one, key: `${one.language} ${one.site}${one.path}` }));

describe('what the search engines are told about every page', () => {
  it('fits the room there is', () => {
    const wrong = lines.flatMap((one) => {
      const title = withYear(one.title, 2027).length;
      const description = withYear(one.description, 2027).length;
      return title > TITLE_MAX || description < DESCRIPTION_MIN || description > DESCRIPTION_MAX
        ? [`${one.key}: ${String(title)}, ${String(description)}`]
        : [];
    });
    expect(wrong).toEqual([]);
  });

  it('says nothing twice', () => {
    for (const field of ['title', 'description'] as const) {
      const all = lines.map((one) => one[field]);
      expect(all.filter((one, index) => all.indexOf(one) !== index)).toEqual([]);
    }
  });

  it('carries the name of its site once, at the end', () => {
    for (const one of lines) {
      const name = SITES[one.site as SiteKey].name;
      expect(one.title.endsWith(` · ${name}`), one.key).toBe(true);
      expect(one.title.split(name), one.key).toHaveLength(2);
    }
  });

  it('types no year, claims nothing, and has no long dashes', () => {
    for (const one of lines) {
      const text = `${one.title} ${one.description}`;
      expect(text.replaceAll(YEAR_MARK, ''), one.key).not.toMatch(/\b20\d\d\b/);
      expect(text, one.key).not.toMatch(/najbolj|najjeftin|najpovoljn|\bbest\b|cheapest|[–—]/i);
    }
  });
});

describe('a line somebody wrote in the admin', () => {
  const wanted = { title: 'Naš naslov', description: 'Naš opis' };

  it('stays', () => {
    expect(wordsFor({ title: 'Moj naslov', description: 'Moj opis' }, wanted)).toBeNull();
  });

  it('does not keep the other one empty', () => {
    expect(wordsFor({ title: 'Moj naslov' }, wanted)).toEqual({ description: 'Naš opis' });
  });

  it('is told from one of ours, which is replaced', () => {
    const ours = SEARCH_WORDS[0]!;
    expect(wordsFor(ours, wanted)).toEqual(wanted);
  });
});
