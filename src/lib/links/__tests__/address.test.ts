import { describe, expect, it } from 'vitest';
import { bare } from '../address';

/**
 * How an address is reduced before it is compared.
 *
 * The comparison has to see `/recnik/pdv-prag` in all of
 * `/en/recnik/pdv-prag`, `/recnik/pdv-prag?pismo=cir` and
 * `/recnik/pdv-prag#primer`, because all three are the same page and the
 * question is only whether that page is there.
 */
describe('the address a link is checked by', () => {
  it('drops the language, the query and the anchor', () => {
    expect(bare('/en/recnik/pdv-prag')).toBe('/recnik/pdv-prag');
    expect(bare('/recnik/pdv-prag?pismo=cir')).toBe('/recnik/pdv-prag');
    expect(bare('/recnik/pdv-prag#primer')).toBe('/recnik/pdv-prag');
    expect(bare('/sr/recnik/pdv-prag')).toBe('/recnik/pdv-prag');
    expect(bare('/sr-Cyrl/recnik/pdv-prag')).toBe('/recnik/pdv-prag');
  });

  it('leaves a word that merely begins with a language alone', () => {
    // "/england" is not "/en" plus "gland".
    expect(bare('/england')).toBe('/england');
    expect(bare('/sredstva')).toBe('/sredstva');
  });

  it('reads a bare language prefix as the home page', () => {
    expect(bare('/en')).toBe('/');
    expect(bare('/en/')).toBe('/');
    expect(bare('/')).toBe('/');
  });

  it('takes the trailing slash off, so one page has one spelling', () => {
    expect(bare('/racunovodstvo/')).toBe('/racunovodstvo');
  });
});
