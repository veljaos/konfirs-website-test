import { afterEach, describe, expect, it, vi } from 'vitest';

let paths: Record<string, string> = {};
vi.mock('@/lib/i18n/available', () => ({ localePaths: async () => paths }));

let script: 'lat' | 'cir' = 'lat';
vi.mock('@/lib/request-context', () => ({ requestContext: async () => ({ script }) }));

const { pageMetadata } = await import('../metadata');

/**
 * The head of a page, and above all its hreflang.
 *
 * An hreflang that names an address the site does not serve is worse than
 * none: a search engine follows it, finds nothing, and learns that the
 * English version is missing. A translated page usually carries a
 * translated slug, so each language names its own.
 */
describe('hreflang when the slug differs by language', () => {
  it('names each language its own address', async () => {
    paths = {
      sr: '/poslovanje-u-srbiji-za-strance',
      en: '/doing-business-in-serbia',
    };
    const meta = await pageMetadata({
      site: 'www',
      locale: 'en',
      path: '/doing-business-in-serbia',
      title: 'Doing business in Serbia',
    });
    const languages = meta.alternates?.languages ?? {};
    expect(String(languages['sr-Latn-RS'])).toContain('/poslovanje-u-srbiji-za-strance');
    expect(String(languages.en)).toContain('/en/doing-business-in-serbia');
    expect(String(languages['x-default'])).toContain('/poslovanje-u-srbiji-za-strance');
  });

  it('leaves out a language the page is not written in', async () => {
    paths = { sr: '/likvidacija' };
    const meta = await pageMetadata({
      site: 'www',
      locale: 'sr',
      path: '/likvidacija',
      title: 'Likvidacija',
    });
    expect(meta.alternates?.languages?.en).toBeUndefined();
  });
});

describe('the head of a page in Cyrillic', () => {
  afterEach(() => {
    script = 'lat';
  });
  const input = {
    site: 'www',
    locale: 'sr',
    path: '/racunovodstvo',
    title: 'Računovodstvo',
    seo: { title: 'Računovodstvo u Beogradu · Konfirs', description: 'Knjige i zarade.' },
  } as const;

  it('is its own canonical and is written in its own letters', async () => {
    paths = { sr: '/racunovodstvo', en: '/accounting' };
    script = 'cir';
    const meta = await pageMetadata(input);
    expect(String(meta.alternates?.canonical)).toMatch(/\/racunovodstvo\?pismo=cir$/);
    expect(meta.title).toEqual({ absolute: 'Рачуноводство у Београду · Konfirs' });
    expect(meta.description).toBe('Књиге и зараде.');
    expect(meta.openGraph?.title).toBe('Рачуноводство у Београду · Konfirs');
  });

  it('lists the same addresses as the Latin and the English one', async () => {
    paths = { sr: '/racunovodstvo', en: '/accounting' };
    const latin = (await pageMetadata(input)).alternates?.languages;
    script = 'cir';
    const cyrillic = (await pageMetadata(input)).alternates?.languages;
    script = 'lat';
    const english = (await pageMetadata({ ...input, locale: 'en', path: '/accounting' })).alternates
      ?.languages;
    expect(cyrillic).toEqual(latin);
    expect(english).toEqual(latin);
    expect(Object.keys(latin ?? {})).toEqual(['sr-Latn-RS', 'sr-Cyrl-RS', 'en', 'x-default']);
  });
});

describe('the name of the site in a title', () => {
  it('stands there once', async () => {
    paths = { sr: '/' };
    const named = await pageMetadata({
      site: 'insights',
      locale: 'sr',
      path: '/',
      title: 'Konfirs Insights, izveštaji',
      seo: {},
    });
    expect(named.title).toEqual({ absolute: 'Konfirs Insights, izveštaji' });
    const plain = await pageMetadata({
      site: 'www',
      locale: 'sr',
      path: '/blog',
      title: 'Blog',
      seo: {},
    });
    expect(plain.title).toEqual({ absolute: 'Blog · Konfirs' });
  });
});
