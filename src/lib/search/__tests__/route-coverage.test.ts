import { describe, expect, it } from 'vitest';
import { CODE_ROUTES, sitesServing } from '@/lib/routes';
import { NOT_INDEXED, ROUTE_PAGES, routeDocuments } from '../routes';
import { SOURCES } from '../documents';
import { INDEXABLE_ROUTES } from '@/lib/seo/sitemap';

/**
 * Every page the code serves is either in the search or named as left out.
 *
 * Round 7c found eight pages missing from the index, among them the
 * deadline calendar and the questionnaire: pages a reader searches for by
 * name and never found, because `buildDocuments` reads the collections and
 * these are routes. Nothing was going to notice, so this does.
 *
 * A route is covered three ways: it is a route page with its words in the
 * message catalogues; it is the index of a collection that is indexed row
 * by row, which is what SOURCES does; or it is named in NOT_INDEXED with
 * the reason. A new route is none of those, so adding one fails here until
 * somebody says which it is.
 */
describe('every code route is indexed or deliberately not', () => {
  const asRoute = new Set(ROUTE_PAGES.map((one) => one.route));
  const asCollection = new Set(SOURCES.map((one) => one.prefix.replace(/^\//, '')).filter(Boolean));

  it('leaves nothing unaccounted for', () => {
    const missing = CODE_ROUTES.filter(
      (route) => !asRoute.has(route) && !asCollection.has(route) && !(route in NOT_INDEXED),
    );
    expect(missing).toEqual([]);
  });

  it('indexes every route the sitemap offers a search engine', () => {
    // A page good enough to put in the sitemap is a page a reader should be
    // able to find in the site's own search.
    const missing = INDEXABLE_ROUTES.filter(
      (route) => !asRoute.has(route) && !asCollection.has(route),
    );
    expect(missing).toEqual([]);
  });

  it('does not both index a route and excuse it', () => {
    const both = ROUTE_PAGES.filter((one) => one.route in NOT_INDEXED).map((one) => one.route);
    expect(both).toEqual([]);
  });

  it('gives every excuse a reason somebody can read', () => {
    for (const [route, why] of Object.entries(NOT_INDEXED)) {
      expect(why, route).toBeTruthy();
      expect((why ?? '').length, route).toBeGreaterThan(20);
    }
  });
});

describe('the route pages themselves', () => {
  const documents = routeDocuments();

  it('has the eight pages round 7c found missing', () => {
    const paths = new Set(documents.filter((one) => one.locale === 'sr').map((one) => one.path));
    for (const path of [
      '/kalendar-rokova',
      '/kako-citati-bilans',
      '/pausal-ili-doo',
      '/srednji-kurs',
      '/upitnik',
      '/provera',
      '/kursevi',
      '/bilten',
    ]) {
      expect(paths, path).toContain(path);
    }
  });

  it('writes a title and a searchable body in both languages', () => {
    for (const document of documents) {
      expect(document.title, `${document.path} ${document.locale}`).not.toBe('');
      expect(document.body, `${document.path} ${document.locale}`).not.toBe('');
    }
  });

  it('puts each page only on a host that serves it', () => {
    for (const document of documents) {
      const entry = ROUTE_PAGES.find((one) => (one.path ?? `/${one.route}`) === document.path);
      expect(entry, document.path).toBeTruthy();
      expect(sitesServing(entry?.route ?? 'blog')).toContain(document.site);
    }
  });

  it('writes one row per host per language, and no duplicates', () => {
    const seen = new Set<string>();
    for (const document of documents) {
      const id = `${document.site}:${document.locale}:${document.path}`;
      expect(seen.has(id), id).toBe(false);
      seen.add(id);
    }
  });
});
