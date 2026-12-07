import { describe, expect, it } from 'vitest';
import { CODE_ROUTES, serves, sitesServing } from '../routes';
import { SITE_KEYS } from '../site';

describe('code routes per host', () => {
  it('gives every host the blog, the search and the account area', () => {
    for (const site of SITE_KEYS) {
      expect(serves(site, 'blog'), site).toBe(true);
      expect(serves(site, 'pretraga'), site).toBe(true);
      expect(serves(site, 'nalog'), site).toBe(true);
    }
  });

  it('keeps the calculators, the documents and the calendar on the main host', () => {
    for (const route of ['kalkulatori', 'dokumenti', 'kalendar-rokova', 'baza-znanja'] as const) {
      expect(sitesServing(route)).toEqual(['www']);
    }
  });

  it('puts the glossary on insights and the case studies on intelligence', () => {
    expect(sitesServing('recnik')).toEqual(['insights']);
    expect(sitesServing('studije')).toEqual(['intelligence']);
  });

  it('leaves no route unserved by any host', () => {
    const orphans = CODE_ROUTES.filter((route) => sitesServing(route).length === 0);
    expect(orphans).toEqual([]);
  });
});
