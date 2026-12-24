import { describe, expect, it, vi } from 'vitest';

const pages = [
  { id: 1, slug: { sr: 'racunovodstvo', en: 'accounting' }, title: { sr: 'R', en: 'A' } },
  { id: 2, slug: { sr: 'za-preduzetnike', en: 'sole-traders' }, title: { sr: 'Z', en: 'S' } },
  { id: 3, slug: { sr: 'nova' }, title: { sr: 'Nova' } },
];
vi.mock('@/lib/payload/client', () => ({
  payloadClient: async () => ({
    collections: {},
    find: async ({ collection }: { collection: string }) => ({
      docs: collection === 'pages' ? pages : [],
    }),
  }),
}));

const { siteOrigin } = await import('@/lib/site');
const { liveHref, withLiveLinks } = await import('../exists');

describe('a link in the language of the reader', () => {
  it('is left as it was typed in Serbian', async () => {
    expect(await liveHref('/racunovodstvo#cena', 'www', 'sr')).toBe('/racunovodstvo#cena');
    expect(await liveHref('/nema-je', 'www', 'sr')).toBeNull();
  });

  it('goes to the English address of the page, however it was typed', async () => {
    for (const typed of ['/racunovodstvo', '/en/racunovodstvo', '/en/accounting']) {
      expect(await liveHref(typed, 'www', 'en')).toBe('/en/accounting');
    }
    expect(await liveHref('/racunovodstvo?a=1#cena', 'www', 'en')).toBe('/en/accounting?a=1#cena');
    expect(await liveHref('/upitnik', 'www', 'en')).toBe('/en/upitnik');
  });

  it("gets the host as it is today, and leaves other people's hosts alone", async () => {
    const today = siteOrigin('www');
    expect(await liveHref('http://konfirs.com/racunovodstvo#cena', 'liro', 'sr')).toBe(
      `${today}/racunovodstvo#cena`,
    );
    expect(await liveHref('http://konfirs.com/racunovodstvo', 'liro', 'en')).toBe(
      `${today}/en/accounting`,
    );
    expect(await liveHref('http://liro.example.com/x', 'www', 'sr')).toBe(
      'http://liro.example.com/x',
    );
  });

  it('is not drawn in English to a page that is only in Serbian', async () => {
    // Not translated, kept in Serbian by the rule, and a route of articles.
    expect(await liveHref('/nova', 'www', 'en')).toBeNull();
    expect(await liveHref('/za-preduzetnike', 'www', 'en')).toBeNull();
    expect(await liveHref('/blog', 'www', 'en')).toBeNull();
    expect(await liveHref('/blog', 'www', 'sr')).toBe('/blog');
  });

  it('takes its card with it in English, and only its address in Serbian', async () => {
    const block = {
      cta: { label: 'x', href: '/nova' },
      items: [
        { title: 'a', href: '/nova' },
        { title: 'b', href: '/racunovodstvo' },
        { title: 'c' },
      ],
    };
    expect(await withLiveLinks(block, 'www', 'en')).toEqual({
      cta: { label: 'x' },
      items: [{ title: 'b', href: '/en/accounting' }, { title: 'c' }],
    });
    expect((await withLiveLinks(block, 'www', 'sr')).items).toHaveLength(3);
  });
});
