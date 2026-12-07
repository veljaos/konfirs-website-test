import { describe, expect, it } from 'vitest';
import { CODE_ROUTES, isCodeRendered, serves, sitesServing } from '../routes';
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

describe('addresses the application renders itself', () => {
  it('reserves the index of a route that has one', () => {
    expect(isCodeRendered('www', 'upitnik')).toBe(true);
    expect(isCodeRendered('www', 'pausal-ili-doo')).toBe(true);
    expect(isCodeRendered('insights', 'recnik')).toBe(true);
    expect(isCodeRendered('liro', 'blog')).toBe(true);
  });

  it('leaves an editor the index of a section whose detail route is code', () => {
    // /dokumenti is a page with an introduction on it; /dokumenti/<slug> is not.
    expect(isCodeRendered('www', 'dokumenti')).toBe(false);
    expect(isCodeRendered('www', 'dokumenti/ugovor-o-delu')).toBe(true);
    expect(isCodeRendered('www', 'kalkulatori')).toBe(false);
    expect(isCodeRendered('www', 'kalkulatori/pausalni-porez')).toBe(true);
    expect(isCodeRendered('intelligence', 'studije')).toBe(false);
    expect(isCodeRendered('intelligence', 'studije/neka-firma')).toBe(true);
  });

  it('reserves nothing on a host that does not serve the route', () => {
    expect(isCodeRendered('liro', 'upitnik')).toBe(false);
    expect(isCodeRendered('www', 'recnik')).toBe(false);
    expect(isCodeRendered('akademija', 'studije/bilo-sta')).toBe(false);
  });

  it('says nothing about an ordinary page', () => {
    expect(isCodeRendered('www', 'cenovnik')).toBe(false);
    expect(isCodeRendered('www', 'pravno/privatnost')).toBe(false);
    expect(isCodeRendered('liro', 'poredjenje/excel')).toBe(false);
  });

  it('ignores leading and trailing slashes', () => {
    expect(isCodeRendered('www', '/upitnik/')).toBe(true);
  });
});
