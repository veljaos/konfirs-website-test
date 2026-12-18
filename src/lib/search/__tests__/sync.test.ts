import type { Payload } from 'payload';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const put = vi.fn<(documents: { id: string }[]) => Promise<void>>();
const drop = vi.fn<(pages: string[]) => Promise<void>>();
let configured = true;

vi.mock('../meili', () => ({
  meiliConfigured: () => configured,
  putDocuments: (documents: { id: string }[]) => put(documents),
  dropByPages: (pages: string[]) => drop(pages),
}));

const { removeDocument, syncDocument } = await import('../sync');

/** A row as the local API would hand it back, in both languages. */
function payloadWith(rows: Record<string, Record<string, unknown> | null>): Payload {
  return {
    findByID: ({ locale }: { locale: string }) => {
      const row = rows[locale];
      return row ? Promise.resolve(row) : Promise.reject(new Error('not found'));
    },
  } as unknown as Payload;
}

const published = {
  id: 7,
  site: 'insights',
  slug: 'bruto-bilans',
  term: 'Bruto bilans',
  _status: 'published',
  updatedAt: '2027-01-02T10:00:00.000Z',
};

beforeEach(() => {
  put.mockReset();
  drop.mockReset();
  configured = true;
});

describe('syncDocument', () => {
  it('writes the languages a row has, and clears the row first', async () => {
    await syncDocument(payloadWith({ sr: published, en: null }), 'glossary', 7);

    // Everything the row held is removed before the new sections go in: a
    // row that lost a heading has fewer sections than it had, and writing
    // without clearing would leave the older, longer version's behind.
    expect(drop).toHaveBeenCalledWith(['glossary_7_sr', 'glossary_7_en']);
    expect(put.mock.calls[0]?.[0].map((document) => document.id)).toEqual(['glossary_7_sr']);
  });

  it('takes an unpublished row out of the index', async () => {
    await syncDocument(
      payloadWith({ sr: { ...published, _status: 'draft' }, en: null }),
      'glossary',
      7,
    );

    expect(put).toHaveBeenCalledWith([]);
    expect(drop).toHaveBeenCalledWith(['glossary_7_sr', 'glossary_7_en']);
  });

  it('takes a row whose own name has become a placeholder out of the index', async () => {
    await syncDocument(
      payloadWith({ sr: { ...published, term: '[PLACEHOLDER] napiši pojam' }, en: null }),
      'glossary',
      7,
    );

    expect(drop).toHaveBeenCalledWith(['glossary_7_sr', 'glossary_7_en']);
  });

  it('leaves a row out when its host does not serve that route', async () => {
    // The glossary is only read on insights; www does not serve /recnik.
    await syncDocument(payloadWith({ sr: { ...published, site: 'www' }, en: null }), 'glossary', 7);

    expect(put).toHaveBeenCalledWith([]);
    expect(drop).toHaveBeenCalledWith(['glossary_7_sr', 'glossary_7_en']);
  });

  it('does nothing at all for a collection that is not indexed', async () => {
    await syncDocument(payloadWith({ sr: published, en: null }), 'leads', 7);
    await removeDocument('leads', 7);

    expect(put).not.toHaveBeenCalled();
    expect(drop).not.toHaveBeenCalled();
  });

  it('does not reach for a service that is not configured', async () => {
    configured = false;
    await syncDocument(payloadWith({ sr: published, en: null }), 'glossary', 7);
    await removeDocument('glossary', 7);

    expect(put).not.toHaveBeenCalled();
    expect(drop).not.toHaveBeenCalled();
  });
});

describe('removeDocument', () => {
  it('drops every section of every language of a deleted row', async () => {
    await removeDocument('posts', 'abc');
    expect(drop).toHaveBeenCalledWith(['posts_abc_sr', 'posts_abc_en']);
  });
});
