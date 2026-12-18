import { describe, expect, it } from 'vitest';
import { RETIRED_PATHS, retiredTo } from '../retired-paths';

describe('retiredTo', () => {
  it('sends the deleted independence-test pages to the calculator', () => {
    expect(retiredTo('/blog/test-samostalnosti-sta-gledati-pre-potpisa')).toBe(
      '/kalkulatori/test-samostalnosti',
    );
    expect(retiredTo('/baza-znanja/test-samostalnosti-u-praksi')).toBe(
      '/kalkulatori/test-samostalnosti',
    );
  });

  it('ignores a trailing slash', () => {
    expect(retiredTo('/baza-znanja/test-samostalnosti-u-praksi/')).toBe(
      '/kalkulatori/test-samostalnosti',
    );
  });

  it('says nothing about a page that still exists', () => {
    expect(retiredTo('/blog')).toBeNull();
    expect(retiredTo('/')).toBeNull();
  });

  it('never sends a reader to another retired address', () => {
    for (const target of Object.values(RETIRED_PATHS)) {
      expect(retiredTo(target)).toBeNull();
    }
  });
});
