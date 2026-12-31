import { describe, expect, it } from 'vitest';
import { DRAFTED_PAGES, withDrafts } from '../../../../scripts/migrate/round-ten-drafts';
import * as drafts from '../../../../scripts/seed/drafts';
import { strancePages } from '../../../../scripts/seed/pages/strance';

/** Every string anywhere in a value. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}

describe('the drafts, on their way into a database that is already there', () => {
  it('replace the marker of the seed, and tell the five steps apart', () => {
    const { value, filled } = withDrafts([
      {
        steps: [
          { title: 'Brisanje iz registra', when: '[PLACEHOLDER] rok', weDo: 'Veljkova rečenica.' },
          {
            title: 'Odluka o pokretanju likvidacije',
            when: '[PLACEHOLDER] rok',
            weDo: '[PLACEHOLDER] Veljko piše šta se tačno donosi i ko potpisuje.',
          },
        ],
      },
    ]);
    const steps = (value as { steps: { when: string; weDo: string }[] }[])[0]!.steps;
    expect(steps[0]).toMatchObject({ when: 'Kraj postupka', weDo: 'Veljkova rečenica.' });
    expect(steps[1]).toMatchObject(drafts.LIKVIDACIJA.steps[0]);
    expect(filled).toBe(3);
  });

  it('never touch a field somebody has written in, not even one that kept the mark', () => {
    const mine = [
      { answer: 'Traje oko pet meseci.' },
      { answer: '[PLACEHOLDER] Veljko piše koliko postupak realno traje. Pitati APR.' },
      { title: 'Moj korak', when: '[PLACEHOLDER] rok' },
    ];
    expect(withDrafts(mine)).toEqual({ value: mine, filled: 0 });
  });

  it('do nothing the second time', () => {
    const once = withDrafts([{ answer: '[PLACEHOLDER] Veljko piše kako to izgleda u praksi.' }]);
    expect(once.filled).toBe(1);
    expect(withDrafts(once.value).filled).toBe(0);
  });
});

describe('the drafts themselves', () => {
  it('hold to the rules every text here holds to', () => {
    for (const text of strings(drafts)) {
      expect(text).not.toMatch(/[–—]/);
      expect(text).not.toMatch(/(?<!\p{L})(vi|vam|vas|vama|vaš\p{L}*)(?!\p{L})/u);
      expect(text).not.toMatch(/telefon/i);
    }
  });

  it('leave every page they are on a draft, with the note that says why', () => {
    for (const page of strancePages()) {
      expect(DRAFTED_PAGES).toContain(page.slug);
      expect(page.hold, page.slug).toBe(true);
      // The sources of a text stand after the mark.
      expect(page.note?.startsWith(drafts.DRAFT_NOTE), page.slug).toBe(true);
      expect(strings(page.blocks).filter((text) => text.includes('[PLACEHOLDER]'))).toEqual([]);
    }
  });
});
