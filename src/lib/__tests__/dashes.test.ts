import { describe, expect, it } from 'vitest';
import { otherCopy, pageCopy } from './sources/copy';

/**
 * The house rule: no em dash and no en dash in anything a person reads.
 *
 * They are not written on a Serbian keyboard, they read as a foreign habit,
 * and in a hyphenated name an en dash is a different character from the
 * hyphen the name is spelt with. A comma, a colon or a full stop says the
 * same thing.
 */

const FORBIDDEN: [string, RegExp][] = [
  ['an em dash', /—/],
  ['an en dash', /–/],
  ['a horizontal bar', /―/],
];

const everything = [...pageCopy, ...otherCopy];

describe('the dashes nobody types', () => {
  it('reads enough copy to be worth trusting', () => {
    expect(everything.length).toBeGreaterThan(2000);
  });

  for (const [name, pattern] of FORBIDDEN) {
    it(`never writes ${name}`, () => {
      const wrong = everything
        .filter(([, text]) => pattern.test(text))
        .map(([where, text]) => `${where}: ${text.slice(0, 110)}`);
      expect(wrong).toEqual([]);
    });
  }
});
