import { describe, expect, it } from 'vitest';
import { CODE_ROUTES, isCodeRendered, sitesServing, type CodeRoute } from '@/lib/routes';
import { RETIRED_PATHS, retiredTo } from '@/lib/retired-paths';
import {
  SOURCES,
  documentId,
  pagesWithoutOwnDocument,
  toDocument,
  toDocuments,
} from '../documents';
import { routeDocuments } from '../routes';

const glossary = SOURCES.find((source) => source.collection === 'glossary');
const pages = SOURCES.find((source) => source.collection === 'pages');

function row(extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 10,
    site: 'insights',
    slug: 'bruto-bilans',
    term: 'Bruto bilans',
    updatedAt: '2027-01-02T10:00:00.000Z',
    ...extra,
  };
}

describe('documentId', () => {
  it('uses only letters, digits, hyphens and underscores', () => {
    const id = documentId('knowledgeBase', 17, 'sr');
    expect(id).toBe('knowledgeBase_17_sr');
    expect(id).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it('separates the language, so one row can be indexed twice', () => {
    expect(documentId('posts', 3, 'sr')).not.toBe(documentId('posts', 3, 'en'));
  });

  it('takes a string id as it comes', () => {
    expect(documentId('posts', 'abc', 'en')).toBe('posts_abc_en');
  });
});

describe('toDocument', () => {
  it('reads the title from the field the source names', () => {
    const document = toDocument(row(), glossary!, 'sr');
    expect(document?.title).toBe('Bruto bilans');
    expect(document?.path).toBe('/recnik/bruto-bilans');
    expect(document?.locale).toBe('sr');
  });

  it('refuses a row with no title, slug or host', () => {
    expect(toDocument(row({ term: '' }), glossary!, 'sr')).toBeNull();
    expect(toDocument(row({ slug: '' }), glossary!, 'sr')).toBeNull();
    expect(toDocument(row({ site: null }), glossary!, 'sr')).toBeNull();
  });

  it('leaves a document whose own name is unwritten out of the index', () => {
    expect(toDocument(row({ term: '[PLACEHOLDER] napiši pojam' }), glossary!, 'sr')).toBeNull();
  });

  it("keeps a document the admin has a note about, because the note is the admin's", () => {
    // Almost every seeded row carries one ("pročitati i potvrditi pre
    // objave"). Skipping on it left the index with the calculators and the
    // glossary in it and nothing else.
    expect(
      toDocument(row({ placeholderNote: '[PLACEHOLDER] seed strana' }), glossary!, 'sr'),
    ).not.toBeNull();
  });

  it('treats a page slug as the whole address', () => {
    expect(toDocument(row({ slug: 'o-nama', title: 'O nama' }), pages!, 'sr')?.path).toBe(
      '/o-nama',
    );
    expect(toDocument(row({ slug: 'home', title: 'Konfirs' }), pages!, 'sr')?.path).toBe('/');
  });

  it('defaults an unmarked row to public access', () => {
    expect(toDocument(row(), glossary!, 'sr')?.access).toBe('public');
    expect(toDocument(row({ access: 'subscription' }), glossary!, 'sr')?.access).toBe(
      'subscription',
    );
  });

  it('gives every source a title field and a prefix that starts with a slash', () => {
    for (const source of SOURCES) {
      expect(source.titleField).not.toBe('');
      if (source.prefix !== '') expect(source.prefix.startsWith('/')).toBe(true);
    }
  });

  it('only indexes collections whose rows have an address code answers at', () => {
    // A result that opens a 404 is worse than no result. `services` was
    // listed at /usluge, where nothing answers: a service is rendered as an
    // editor's page of the same slug.
    for (const source of SOURCES) {
      if (source.prefix === '') continue;
      // A row of the price list is a place on an editor's page, not an address.
      if (source.collection === 'servicePrices') continue;
      const first = source.prefix.replace(/^\//, '').split('/')[0] ?? '';
      expect(
        (CODE_ROUTES as readonly string[]).includes(first),
        `${source.collection} is indexed at ${source.prefix}, which is not a code route`,
      ).toBe(true);
      const host = sitesServing(first as CodeRoute)[0];
      expect(host, `${source.collection}: no host serves ${first}`).toBeDefined();
      expect(
        isCodeRendered(host!, `${first}/anything`),
        `${source.collection}: nothing answers under ${source.prefix}`,
      ).toBe(true);
    }
  });
});

/**
 * An address that redirects is not a page to find.
 *
 * Round 9: `/knjigovodstvo-za/it-i-programiranje` answers 301 to
 * `/racunovodstvo-za-it`, and it was still indexed and still winning, for
 * "frilenser" among others. The row stays so that an old link still works;
 * what it must not do is compete with the page it hands the reader to.
 */
describe('a page that redirects', () => {
  const industries = SOURCES.find((source) => source.collection === 'industries');

  it('is not indexed', () => {
    expect(industries).toBeTruthy();
    const made = toDocument(
      {
        id: 3,
        site: 'www',
        slug: 'it-i-programiranje',
        name: 'IT i programiranje',
        updatedAt: '2027-01-02T10:00:00.000Z',
      },
      industries!,
      'sr',
    );
    expect(made).toBeNull();
  });

  it('while the page it redirects to is', () => {
    const made = toDocument(
      {
        id: 4,
        site: 'www',
        slug: 'ugostiteljstvo',
        name: 'Ugostiteljstvo',
        updatedAt: '2027-01-02T10:00:00.000Z',
      },
      industries!,
      'sr',
    );
    expect(made?.path).toBe('/knjigovodstvo-za/ugostiteljstvo');
  });

  it('and no path any source would write is a retired one', () => {
    // The rule, rather than the one example: whatever a source produces,
    // it is an address a reader can open.
    for (const source of SOURCES) {
      for (const slug of Object.keys(RETIRED_PATHS)) {
        const bare = slug.replace(/^\//, '');
        const made = toDocument(
          { id: 5, site: 'www', slug: bare, name: 'x', title: 'x', term: 'x' },
          source,
          'sr',
        );
        if (made) expect(retiredTo(made.path), made.path).toBeNull();
      }
    }
  });
});

describe('every searchable page has one document of its own', () => {
  const text = (value: string) => ({ type: 'text', text: value, version: 1 });
  const node = (type: string, value: string, tag?: string) => ({
    type,
    ...(tag ? { tag } : {}),
    version: 1,
    children: [text(value)],
  });
  const richText = (...children: object[]) => ({ root: { type: 'root', version: 1, children } });
  const words = {
    keywords: [{ text: 'majstor' }],
    questions: [{ text: 'Ko vodi knjige izvođaču?' }],
  };

  // What the five trades look like: the text opens with a heading, so
  // there is nothing before the first section.
  const opensWithHeading = richText(
    node('heading', 'Situacije', 'h2'),
    node('paragraph', 'Privremena situacija i okončana situacija.'),
    node('heading', 'Gradilište', 'h2'),
    node('paragraph', 'Materijal se vodi po gradilištu.'),
  );
  const opensWithText = richText(
    node('paragraph', 'Uvodna rečenica pre prvog naslova.'),
    node('heading', 'Situacije', 'h2'),
    node('paragraph', 'Privremena situacija.'),
    node('heading', 'Gradilište', 'h2'),
    node('paragraph', 'Materijal se vodi po gradilištu.'),
  );

  it.each(SOURCES.map((source) => [source.collection, source] as const))('%s', (_name, source) => {
    for (const body of [opensWithHeading, opensWithText]) {
      const documents = toDocuments(
        {
          id: 1,
          site: 'www',
          slug: 'strana',
          [source.titleField]: 'Naslov strane',
          ...Object.fromEntries(source.bodyFields.map((field) => [field, body])),
          ...words,
        },
        source,
        'sr',
      );
      expect(pagesWithoutOwnDocument(documents)).toEqual([]);
      const [own, ...sections] = documents;
      expect(own?.title).toBe('Naslov strane');
      expect(own?.heading).toBe('');
      expect(own?.keywords).toContain('majstor');
      expect(own?.questions).toContain('izvođaču');
      for (const section of sections) {
        expect(section.keywords + section.questions).toBe('');
      }
    }
  });

  it('keeps the opening words on the page and the headings on the sections', () => {
    const industries = SOURCES.find((source) => source.collection === 'industries')!;
    const base = { id: 1, slug: 'gradjevinarstvo', name: 'Građevinarstvo' };
    const withText = toDocuments({ ...base, body: opensWithText }, industries, 'sr');
    expect(withText.map((one) => one.heading)).toEqual(['', 'Situacije', 'Gradilište']);
    expect(withText[0]?.body).toContain('Uvodna rečenica');
    const withHeading = toDocuments({ ...base, body: opensWithHeading }, industries, 'sr');
    expect(withHeading.map((one) => one.heading)).toEqual(['', 'Situacije', 'Gradilište']);
    expect(withHeading[0]?.path).toBe('/knjigovodstvo-za/gradjevinarstvo');
  });

  it('and so do the pages that are code', () => {
    const documents = routeDocuments();
    expect(pagesWithoutOwnDocument(documents)).toEqual([]);
    const upitnik = documents.find((one) => one.path === '/upitnik' && one.locale === 'sr');
    expect(upitnik?.questions).not.toBe('');
  });

  it('says which page breaks the rule', () => {
    expect(
      pagesWithoutOwnDocument([
        { id: 'a', page: 'a', path: '/a' },
        { id: 'b_s1', page: 'b', path: '/b#c' },
        { id: 'c', page: 'c', path: '/c#d' },
      ]),
    ).toEqual(['b', 'c']);
  });
});

/**
 * A term in the Rečnik is its definition.
 *
 * Until round eleven only `body` was read, which is empty on most terms,
 * and every one of them was in the index as a bare name.
 */
describe('a Rečnik entry', () => {
  const glossary = SOURCES.find((one) => one.collection === 'glossary')!;
  const [found] = toDocuments(
    {
      id: 1,
      site: 'insights',
      slug: 'amortizacija',
      term: 'Amortizacija',
      oneLiner: 'Trošak opreme kroz više godina.',
      definition: 'Laptop kupljen u januaru nije ceo trošak januara.',
      alsoCalled: [{ text: 'otpis opreme' }],
      keywords: [{ text: 'osnovno sredstvo' }],
    },
    glossary,
    'sr',
  );

  it('carries its sentence, its definition and its other names', () => {
    expect(found?.excerpt).toBe('Trošak opreme kroz više godina.');
    expect(found?.body).toContain('Laptop kupljen u januaru');
    expect(found?.keywords).toContain('osnovno sredstvo');
    expect(found?.keywords).toContain('otpis opreme');
  });
});
