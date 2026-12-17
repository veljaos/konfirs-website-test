import { describe, expect, it } from 'vitest';
import { CODE_ROUTES, isCodeRendered, sitesServing, type CodeRoute } from '@/lib/routes';
import { SOURCES, documentId, toDocument } from '../documents';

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
  it('uses only characters Meilisearch accepts in a primary key', () => {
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
