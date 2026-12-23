import type { Payload } from 'payload';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const write = vi.fn<(pages: string[], documents: { id: string }[], req: unknown) => void>();
let ready = true;

vi.mock('../store', () => ({
  pagesReady: () => Promise.resolve(ready),
  writeCollection: vi.fn(),
  writePages: (_payload: unknown, pages: string[], documents: { id: string }[], req: unknown) => {
    write(pages, documents, req);
    return Promise.resolve();
  },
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

const none = {} as Payload;

const published = {
  id: 7,
  site: 'insights',
  slug: 'bruto-bilans',
  term: 'Bruto bilans',
  _status: 'published',
  updatedAt: '2027-01-02T10:00:00.000Z',
};

beforeEach(() => {
  write.mockReset();
  ready = true;
});

describe('syncDocument', () => {
  it('writes the languages a row has, and clears the row first', async () => {
    await syncDocument(payloadWith({ sr: published, en: null }), 'glossary', 7);

    // Every page the row could occupy is named, so the languages it lost go.
    const [pages, documents] = write.mock.calls[0]!;
    expect(pages).toEqual(['glossary_7_sr', 'glossary_7_en']);
    expect(documents.map((document) => document.id)).toEqual(['glossary_7_sr']);
  });

  it('takes an unpublished row out of the index', async () => {
    await syncDocument(
      payloadWith({ sr: { ...published, _status: 'draft' }, en: null }),
      'glossary',
      7,
    );

    expect(write).toHaveBeenCalledWith(['glossary_7_sr', 'glossary_7_en'], [], undefined);
  });

  it('takes a row whose own name has become a placeholder out of the index', async () => {
    await syncDocument(
      payloadWith({ sr: { ...published, term: '[PLACEHOLDER] napiši pojam' }, en: null }),
      'glossary',
      7,
    );

    expect(write).toHaveBeenCalledWith(['glossary_7_sr', 'glossary_7_en'], [], undefined);
  });

  it('leaves a row out when its host does not serve that route', async () => {
    // The glossary is only read on insights; www does not serve /recnik.
    await syncDocument(payloadWith({ sr: { ...published, site: 'www' }, en: null }), 'glossary', 7);

    expect(write).toHaveBeenCalledWith(['glossary_7_sr', 'glossary_7_en'], [], undefined);
  });

  it('does nothing at all for a collection that is not indexed', async () => {
    await syncDocument(payloadWith({ sr: published, en: null }), 'leads', 7);
    await removeDocument(none, 'leads', 7);

    expect(write).not.toHaveBeenCalled();
  });

  it('reads nothing while the table is not there', async () => {
    ready = false;
    await syncDocument(payloadWith({ sr: published, en: null }), 'glossary', 7);

    expect(write).not.toHaveBeenCalled();
  });
});

describe('removeDocument', () => {
  it('drops every section of every language of a deleted row', async () => {
    await removeDocument(none, 'posts', 'abc');
    expect(write).toHaveBeenCalledWith(['posts_abc_sr', 'posts_abc_en'], [], undefined);
  });
});
