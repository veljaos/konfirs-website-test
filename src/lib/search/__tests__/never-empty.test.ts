import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Payload } from 'payload';

/**
 * A question with one word the index knows is never answered with nothing.
 *
 * The index here is a stand-in that behaves as Meilisearch was measured to:
 * a search for several words finds nothing when one of them is unknown, and
 * a search for one known word finds its pages.
 */
const PAGES: Record<string, string[]> = {
  hitno: ['/predaja-kancelarije'],
  ugovor: ['/dokumenti/ugovor-o-delu', '/predaja-kancelarije'],
  radinka: ['/za-preduzetnike'],
  likv: ['/recnik/likvidnost'],
};

const document = (path: string) => ({
  id: path,
  collection: 'pages',
  kind: 'strana',
  site: 'www',
  title: path,
  heading: '',
  excerpt: '',
  body: '',
  path,
  access: 'public',
});

const asked: string[] = [];
vi.mock('../meili', () => ({
  INDEX: 'konfirs',
  searchClient: () => ({
    multiSearch: async ({ queries }: { queries: { q: string }[] }) => ({
      results: queries.map(({ q }) => {
        asked.push(q);
        const hits = (PAGES[q] ?? []).map(document);
        return { hits, estimatedTotalHits: hits.length };
      }),
    }),
  }),
}));

const { search } = await import('../query');
const payload = { find: async () => ({ docs: [] }) } as unknown as Payload;
const ask = (query: string) =>
  search(payload, query, { site: 'www', locale: 'sr', limit: 10, suggest: false });

afterEach(() => {
  asked.length = 0;
});

describe('a query that finds nothing as a whole', () => {
  it('is asked word by word, and one unknown word costs nothing', async () => {
    const answer = await ask(
      'postvoani molim vas hitno mi treba ugovor za radinka na kratko par dana posla',
    );
    expect(answer.engine).toBe('meilisearch');
    expect(answer.hits.map((hit) => hit.path)).toContain('/dokumenti/ugovor-o-delu');
    // On two of the words, so above the pages that are on one.
    expect(answer.hits[0]?.path).toBe('/predaja-kancelarije');
    expect(answer.total).toBe(3);
    expect(answer.counts).toEqual({ strana: 3 });
  });

  it('falls back to the beginning of a word nobody ever wrote', async () => {
    const answer = await ask('Kako da znam da li sam likvdian?');
    expect(answer.hits.map((hit) => hit.path)).toEqual(['/recnik/likvidnost']);
  });

  it('and says so honestly when not one word is anything', async () => {
    expect((await ask('zzzqqq')).hits).toEqual([]);
  });

  it('is not asked twice when the first answer had something in it', async () => {
    await ask('ugovor');
    expect(asked.length).toBeLessThanOrEqual(4);
  });
});
