import { describe, expect, it, vi } from 'vitest';

let paths: Record<string, string> = {};
vi.mock('@/lib/i18n/available', () => ({ localePaths: async () => paths }));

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
