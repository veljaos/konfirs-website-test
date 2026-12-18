import { describe, expect, it } from 'vitest';
import en from '../../../messages/en.json';
import sr from '../../../messages/sr.json';
import { PLACEHOLDER_MARK } from '@/lib/blocks/placeholders';

/**
 * A placeholder belongs in the database, never in the code.
 *
 * Copy that is still waiting for Veljko lives in a page in the admin, where
 * the placeholder rule hides it from visitors and shows it in the preview.
 * The message catalogues are different: they are shipped, they are read by
 * every page, and nothing filters them. A `[PLACEHOLDER]` there reaches a
 * visitor, which is how "Pravo na dalju objavu kursne liste proveravamo..."
 * came to be printed under the exchange-rate feed.
 *
 * One sentence is allowed, and only because the page that prints it now
 * passes it through the same rule as everything else.
 */
const ALLOWED = new Set(['rates.legalNote']);

function flatten(tree: Record<string, unknown>, prefix = ''): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]): [string, string][] => {
    const at = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') return [[at, value]];
    if (value && typeof value === 'object') return flatten(value as Record<string, unknown>, at);
    return [];
  });
}

describe('the message catalogues', () => {
  for (const [name, catalogue] of [
    ['sr', sr],
    ['en', en],
  ] as const) {
    it(`${name} carries no placeholder a visitor could read`, () => {
      const marked = flatten(catalogue as Record<string, unknown>)
        .filter(([key, text]) => text.includes(PLACEHOLDER_MARK) && !ALLOWED.has(key))
        .map(([key]) => key);
      expect(marked).toEqual([]);
    });
  }

  it('reads enough of them to be worth trusting', () => {
    expect(flatten(sr as Record<string, unknown>).length).toBeGreaterThan(900);
  });
});
