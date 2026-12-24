import { describe, expect, it, vi } from 'vitest';
import { CODE_ROUTES, isCodeRendered, sitesServing, type CodeRoute } from '@/lib/routes';
import { siteOrigin } from '@/lib/site';
import { COLLECTION_PATHS } from '@/lib/i18n/addresses';
import { sitemapEntries, sitemapXml } from '../sitemap';

const WWW = siteOrigin('www');

/**
 * A payload stand-in that answers with whatever rows a test gives it.
 *
 * It answers `locale: 'all'` the way Payload does, with each localized field
 * as a map of locale to value, because that pass is what decides whether a
 * document is offered in English and under which address. A row marked
 * `english: true` has English written into it, under its own slug.
 */
function fakePayload(rows: Record<string, Record<string, unknown>[]>) {
  return {
    // Which collections keep drafts, the way the configuration says it.
    collections: {
      ...Object.fromEntries(
        COLLECTION_PATHS.map(({ collection }) => [
          collection,
          { config: { versions: { drafts: true } } },
        ]),
      ),
      calculators: { config: { versions: {} } },
    },
    find: vi.fn(async ({ collection, locale }: { collection: string; locale?: string }) => {
      const docs: Record<string, unknown>[] = (rows[collection] ?? []).map((row, index) => ({
        ...row,
        id: index + 1,
      }));
      if (locale !== 'all') return { docs };
      return {
        docs: docs.map((row) => ({
          ...row,
          slug: { sr: row.slug, ...(row.english ? { en: `${String(row.slug)}-en` } : {}) },
          title: { sr: row.title, ...(row.english ? { en: `Title ${String(row.slug)}` } : {}) },
        })),
      };
    }),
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

  it('asks for published rows only where a collection keeps drafts', async () => {
    // Asked of a collection without them, `_status` is refused and the whole
    // collection falls out of the map without a word: no calculator was in it.
    const payload = fakePayload({ calculators: [page('otpremnina')] });
    const asked = payload.find;
    (payload as { find: unknown }).find = vi.fn(
      (query: { collection: string; where?: unknown }) => {
        const status = JSON.stringify(query.where ?? {}).includes('_status');
        if (query.collection === 'calculators' && status) throw new Error('no such field');
        return asked(query);
      },
    );
    const entries = await sitemapEntries(payload as never, 'www');
    expect(entries.map((entry) => entry.path)).toContain('/kalkulatori/otpremnina');
  });

  it('never offers an account page', async () => {
    const entries = await sitemapEntries(
      fakePayload({ pages: [page('nalog/nesto')] }) as never,
      'www',
    );
    expect(entries.every((entry) => !entry.path.startsWith('/nalog'))).toBe(true);
  });

  it('lists a page nobody has read yet, and leaves out what is marked noindex', async () => {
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
    expect(paths).toContain('/probna');
    expect(paths).not.toContain('/skrivena');
  });

  it('puts the home page at the root, and not a second time at its slug', async () => {
    const entries = await sitemapEntries(fakePayload({ pages: [page('pocetna')] }) as never, 'www');
    expect(entries.filter((entry) => entry.path === '/')).toHaveLength(1);
    expect(entries.map((entry) => entry.path)).not.toContain('/pocetna');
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

  it('points the English alternate at the English slug, not at the Serbian one', async () => {
    const entries = await sitemapEntries(
      fakePayload({ glossary: [page('bilans', { english: true })] }) as never,
      'insights',
    );
    const entry = entries.find((row) => row.path === '/recnik/bilans');
    expect(entry?.pathByLocale?.en).toBe('/recnik/bilans-en');

    const xml = sitemapXml(entries, 'insights');
    expect(xml).toContain(`hreflang="en" href="${siteOrigin('insights')}/en/recnik/bilans-en"`);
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
    expect(xml).toContain(`hreflang="sr-Latn-RS" href="${WWW}/blog/nesto"`);
    expect(xml).toContain(`<loc>${WWW}/blog/nesto?pismo=cir</loc>`);
    expect(xml).toContain(`hreflang="sr-Cyrl-RS" href="${WWW}/blog/nesto?pismo=cir"`);
    expect(xml).toContain(`<loc>${WWW}/en/blog/nesto</loc>`);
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

describe('on the server', () => {
  it('gives https addresses of the real hosts, whatever is left in .env', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_SITE_SCHEME', 'http');
    const xml = sitemapXml([{ path: '/racunovodstvo', locales: ['sr', 'en'] }], 'www');
    vi.unstubAllEnvs();
    expect(xml).toContain('<loc>https://konfirs.com/racunovodstvo</loc>');
    expect(xml.replace(/https:\/\/konfirs\.com/g, '')).not.toContain('konfirs.com');
    expect(xml.match(/http:\/\/(?!www\.(w3|sitemaps)\.org)/g)).toBeNull();
  });
});
