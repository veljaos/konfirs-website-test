import { describe, expect, it, vi } from 'vitest';

/**
 * The rule under test is Veljko's: a language appears in the switch only
 * where the page in front of the reader exists in it. The payload client is
 * mocked, because what matters here is which address each option points at.
 */
const docs: Record<
  string,
  { id: number; slug: Record<string, string>; title: Record<string, string> }[]
> = {
  pages: [
    {
      id: 1,
      slug: { sr: 'pocetna', en: 'home' },
      title: { sr: 'Početna', en: 'Home' },
    },
    {
      id: 2,
      slug: { sr: 'za-strance', en: 'for-foreigners' },
      title: { sr: 'Za strance', en: 'For foreigners' },
    },
    { id: 3, slug: { sr: 'konsalting' }, title: { sr: 'Konsalting' } },
    { id: 4, slug: { sr: 'znanje', en: 'knowledge' }, title: { sr: 'Znanje', en: 'Knowledge' } },
  ],
  posts: [{ id: 9, slug: { sr: 'pausal-ili-knjige' }, title: { sr: 'Paušal ili knjige' } }],
};

vi.mock('@/lib/payload/client', () => ({
  payloadClient: async () => ({
    collections: {},
    // `locale: 'all'` hands back every localized field as a map.
    find: async ({ collection, locale }: { collection: string; locale?: string }) => {
      expect(locale).toBe('all');
      return { docs: docs[collection] ?? [] };
    },
  }),
}));

const { languageOptions } = await import('../available');

describe('the language switch', () => {
  it('offers both scripts and English on a page that has all three', async () => {
    const options = await languageOptions('www', 'sr', 'lat', '/za-strance');
    expect(options.map((option) => [option.key, option.href])).toEqual([
      ['sr-lat', '/za-strance'],
      ['sr-cir', '/za-strance?pismo=cir'],
      ['en', '/en/for-foreigners'],
    ]);
    expect(options.filter((option) => option.current).map((option) => option.key)).toEqual([
      'sr-lat',
    ]);
  });

  it('takes the reader to the nearest English page where nobody wrote one', async () => {
    const options = await languageOptions('www', 'sr', 'lat', '/konsalting');
    expect(options.map((option) => option.key)).toEqual(['sr-lat', 'sr-cir', 'en']);
    expect(options.at(-1)?.href).toBe('/en?from=sr');
  });

  it('finds the page by the slug the reader is actually on', async () => {
    const options = await languageOptions('www', 'en', 'lat', '/en/for-foreigners');
    expect(options.find((option) => option.key === 'sr-lat')?.href).toBe('/za-strance');
    expect(options.find((option) => option.current)?.key).toBe('en');
  });

  it('keeps the home page at the root in each language', async () => {
    const options = await languageOptions('www', 'sr', 'cir', '/');
    expect(options.map((option) => option.href)).toEqual(['/', '/?pismo=cir', '/en']);
    expect(options.find((option) => option.current)?.key).toBe('sr-cir');
  });

  it('offers every language on a page written in code', async () => {
    const options = await languageOptions('www', 'sr', 'lat', '/kalendar-rokova');
    expect(options.map((option) => option.href)).toEqual([
      '/kalendar-rokova',
      '/kalendar-rokova?pismo=cir',
      '/en/kalendar-rokova',
    ]);
  });

  it('carries the query over, so a filtered page stays filtered', async () => {
    const options = await languageOptions('www', 'sr', 'lat', '/kalendar-rokova?profil=doo');
    expect(options.map((option) => option.href)).toEqual([
      '/kalendar-rokova?profil=doo',
      '/kalendar-rokova?profil=doo&pismo=cir',
      '/en/kalendar-rokova?profil=doo',
    ]);
  });

  it('reads a document under a collection prefix', async () => {
    const options = await languageOptions('www', 'sr', 'lat', '/blog/pausal-ili-knjige');
    expect(options.map((option) => option.href)).toEqual([
      '/blog/pausal-ili-knjige',
      '/blog/pausal-ili-knjige?pismo=cir',
      '/en/knowledge?from=sr',
    ]);
  });

  it('sends a reader on an English address back to the language the text is in', async () => {
    // The post is in Serbian only, and the proxy hands /en/... back to it.
    const options = await languageOptions('www', 'en', 'lat', '/en/blog/pausal-ili-knjige');
    expect(options.map((option) => option.href)).toEqual([
      '/blog/pausal-ili-knjige',
      '/blog/pausal-ili-knjige?pismo=cir',
      '/en/knowledge?from=sr',
    ]);
  });
});

describe('an English reader on a Serbian address', () => {
  it('is offered both Serbian scripts and the page it is on', async () => {
    // `/en/konsalting`: the page has no English version, so Payload falls
    // back and renders the Serbian text under the English prefix. The reader
    // must still be able to get back.
    const options = await languageOptions('www', 'en', 'lat', '/en/konsalting');
    expect(options.map((option) => [option.key, option.href])).toEqual([
      ['sr-lat', '/konsalting'],
      ['sr-cir', '/konsalting?pismo=cir'],
      ['en', '/en?from=sr'],
    ]);
  });

  it('is offered Serbian on a page it does have in English', async () => {
    // `/en/za-strance` is the Serbian slug under the English prefix: the same
    // document, whose English address is `/en/for-foreigners`.
    const options = await languageOptions('www', 'en', 'lat', '/en/za-strance');
    expect(options.map((option) => [option.key, option.href])).toEqual([
      ['sr-lat', '/za-strance'],
      ['sr-cir', '/za-strance?pismo=cir'],
      ['en', '/en/for-foreigners'],
    ]);
    expect(options.find((option) => option.current)?.key).toBe('en');
  });

  it('is offered Serbian on the English home page', async () => {
    const options = await languageOptions('www', 'en', 'lat', '/en');
    expect(options.map((option) => [option.key, option.href])).toEqual([
      ['sr-lat', '/'],
      ['sr-cir', '/?pismo=cir'],
      ['en', '/en'],
    ]);
    expect(options.find((option) => option.current)?.key).toBe('en');
  });
});
