import { describe, expect, it, vi } from 'vitest';
import { CODE_ROUTES, isCodeRendered, sitesServing, type CodeRoute } from '@/lib/routes';
import { siteOrigin } from '@/lib/site';
import { COLLECTION_PATHS, sitemapEntries, sitemapXml } from '../sitemap';

const WWW = siteOrigin('www');

/**
 * A payload stand-in that answers with whatever rows a test gives it, and
 * remembers which locale it was asked in: the English pass is the one that
 * decides whether a page is offered as English at all.
 */
function fakePayload(rows: Record<string, Record<string, unknown>[]>) {
  return {
    find: vi.fn(async ({ collection, locale }: { collection: string; locale?: string }) => ({
      docs: (rows[collection] ?? []).filter((row) =>
        locale === 'en' ? row.english === true : true,
      ),
    })),
  };
}

const page = (slug: string, extra: Record<string, unknown> = {}) => ({
  slug,
  title: `Naslov ${slug}`,
  updatedAt: '2027-01-15T10:00:00.000Z',
  ...extra,
});

describe('what a host offers', () => {
  it('lists the code routes this host serves and no others', async () => {
    const insights = await sitemapEntries(fakePayload({}) as never, 'insights');
    const paths = insights.map((entry) => entry.path);

    expect(paths).toContain('/recnik');
    expect(paths).toContain('/kako-citati-bilans');
    expect(paths).not.toContain('/kalendar-rokova');
    expect(paths).not.toContain('/kursevi');
  });

  it('never offers an account page', async () => {
    const entries = await sitemapEntries(
      fakePayload({ pages: [page('nalog/nesto')] }) as never,
      'www',
    );
    expect(entries.every((entry) => !entry.path.startsWith('/nalog'))).toBe(true);
  });

  it('leaves out seeded copy and anything marked noindex', async () => {
    const entries = await sitemapEntries(
      fakePayload({
        pages: [
          page('usluge'),
          page('probna', { placeholderNote: '[PLACEHOLDER]' }),
          page('skrivena', { seo: { noindex: true } }),
        ],
      }) as never,
      'www',
    );
    const paths = entries.map((entry) => entry.path);

    expect(paths).toContain('/usluge');
    expect(paths).not.toContain('/probna');
    expect(paths).not.toContain('/skrivena');
  });

  it('puts the home page at the root, not at /home', async () => {
    const entries = await sitemapEntries(fakePayload({ pages: [page('home')] }) as never, 'www');
    expect(entries.filter((entry) => entry.path === '/')).toHaveLength(1);
    expect(entries.map((entry) => entry.path)).not.toContain('/home');
  });

  it('lists one address once, however many lists put it there', async () => {
    const entries = await sitemapEntries(
      fakePayload({ pages: [page('blog'), page('blog')] }) as never,
      'www',
    );
    expect(entries.filter((entry) => entry.path === '/blog')).toHaveLength(1);
  });
});

describe('which languages a page is offered in', () => {
  it('offers English only where somebody wrote English', async () => {
    const entries = await sitemapEntries(
      fakePayload({
        glossary: [page('amortizacija'), page('bilans', { english: true })],
      }) as never,
      'insights',
    );

    const serbianOnly = entries.find((entry) => entry.path === '/recnik/amortizacija');
    const both = entries.find((entry) => entry.path === '/recnik/bilans');

    expect(serbianOnly?.locales).toEqual(['sr']);
    expect(both?.locales).toEqual(['sr', 'en']);
  });

  it('offers the code routes in both, because their words are in the catalogues', async () => {
    const entries = await sitemapEntries(fakePayload({}) as never, 'insights');
    expect(entries.find((entry) => entry.path === '/recnik')?.locales).toEqual(['sr', 'en']);
  });
});

describe('the XML', () => {
  it('writes a loc, a lastmod and one alternate per language', () => {
    const xml = sitemapXml(
      [{ path: '/blog/nesto', lastModified: '2027-01-15T10:00:00.000Z', locales: ['sr', 'en'] }],
      'www',
    );

    expect(xml).toContain(`<loc>${WWW}/blog/nesto</loc>`);
    expect(xml).toContain('<lastmod>2027-01-15</lastmod>');
    expect(xml).toContain(`hreflang="sr" href="${WWW}/blog/nesto"`);
    expect(xml).toContain(`hreflang="en" href="${WWW}/en/blog/nesto"`);
  });

  it('escapes what would otherwise break the document', () => {
    const xml = sitemapXml([{ path: '/trazi?q=a&b', locales: ['sr'] }], 'www');
    expect(xml).toContain('q=a&amp;b');
    expect(xml).not.toContain('q=a&b<');
  });

  it('leaves lastmod out when nothing says when', () => {
    expect(sitemapXml([{ path: '/', locales: ['sr'] }], 'www')).not.toContain('<lastmod>');
  });
});

describe('COLLECTION_PATHS', () => {
  it('only lists collections that code answers for', () => {
    // A prefix with no route behind it sends crawlers and search results to
    // a 404. `/usluge/knjigovodstvo` and `/serijal/...` did exactly that.
    for (const { collection, prefix } of COLLECTION_PATHS) {
      const first = prefix.replace(/^\//, '').split('/')[0] ?? '';
      expect(
        (CODE_ROUTES as readonly string[]).includes(first),
        `${collection} is listed at ${prefix}, which is not a code route`,
      ).toBe(true);
      // Checked on a host that actually serves the route: the question is
      // whether code answers under the prefix, not which host offers it.
      const host = sitesServing(first as CodeRoute)[0];
      expect(host, `${collection}: no host serves ${first}`).toBeDefined();
      expect(
        isCodeRendered(host!, `${first}/anything`),
        `${collection}: nothing answers under ${prefix}`,
      ).toBe(true);
    }
  });
});
