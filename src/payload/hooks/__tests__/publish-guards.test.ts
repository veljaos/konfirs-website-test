import { describe, expect, it } from 'vitest';
import type { CollectionBeforeValidateHook } from 'payload';
import {
  noPlaceholderWhenPublished,
  readBeforePublishing,
  trainingNeedsALesson,
} from '../publish-guards';

/**
 * What the admin refuses to put in front of a visitor.
 *
 * The rules are small and the cost of breaking them is not: a page that says
 * [PLACEHOLDER] out loud, or a training whose button opens nothing.
 */

type Args = Parameters<CollectionBeforeValidateHook>[0];

/** The hooks are sync or async; a promise either way makes the tests read alike. */
async function call(hook: CollectionBeforeValidateHook, args: Partial<Args>) {
  return await hook({ data: {}, req: {}, operation: 'update', ...args } as Args);
}

describe('a page whose own name is still a note to ourselves', () => {
  it('is refused when it is published', async () => {
    await expect(
      call(noPlaceholderWhenPublished, {
        data: { _status: 'published', title: '[PLACEHOLDER] napiši naslov' },
      }),
    ).rejects.toThrow(/PLACEHOLDER/);
  });

  it('is refused for what a search engine would be told', async () => {
    await expect(
      call(noPlaceholderWhenPublished, {
        data: {
          _status: 'published',
          title: 'Gotov naslov',
          seo: { description: '[PLACEHOLDER] opis za pretraživače' },
        },
      }),
    ).rejects.toThrow(/PLACEHOLDER/);
  });

  it('is saved happily as a draft', async () => {
    await expect(
      call(noPlaceholderWhenPublished, {
        data: { _status: 'draft', title: '[PLACEHOLDER] napiši naslov' },
      }),
    ).resolves.toBeTruthy();
  });

  it("does not count the admin's own note, which is where the marker belongs", async () => {
    await expect(
      call(noPlaceholderWhenPublished, {
        data: {
          _status: 'published',
          title: 'Gotov naslov',
          placeholderNote: '[PLACEHOLDER] seed strana',
        },
      }),
    ).resolves.toBeTruthy();
  });

  it('leaves a marker inside a section alone, because no visitor reads it', async () => {
    // lib/blocks/placeholders.ts drops the line, the row, or the whole
    // section before it is rendered. Veljko asked for the unwritten lines to
    // stay in the document and be visible in the admin, so refusing to
    // publish because of one would refuse a page that is correct.
    await expect(
      call(noPlaceholderWhenPublished, {
        data: {
          _status: 'published',
          title: 'Gotov naslov',
          blocks: [{ items: [{ card: { text: 'ovde je [PLACEHOLDER]' } }] }],
        },
      }),
    ).resolves.toBeTruthy();
  });
});

describe('a page that must not go live half written', () => {
  it('is refused while a marker is still in its sections', async () => {
    await expect(
      call(noPlaceholderWhenPublished, {
        data: {
          _status: 'published',
          title: 'Opšta pravila poslovanja',
          holdUntilWritten: true,
          blocks: [{ sections: [{ paragraphs: ['[PLACEHOLDER] ceo tekst piše Veljko'] }] }],
        },
      }),
    ).rejects.toThrow(/PLACEHOLDER/);
  });

  it('goes live once the last marker is gone', async () => {
    await expect(
      call(noPlaceholderWhenPublished, {
        data: {
          _status: 'published',
          title: 'Opšta pravila poslovanja',
          holdUntilWritten: true,
          blocks: [{ sections: [{ paragraphs: ['Pod ovim uslovima radimo.'] }] }],
        },
      }),
    ).resolves.toBeTruthy();
  });

  it('reads the box from the saved document, not only from what is being sent', async () => {
    // The admin sends the fields that changed. Publishing changes `_status`
    // alone, so the box has to be read from the document on disk.
    await expect(
      call(noPlaceholderWhenPublished, {
        data: { _status: 'published' },
        originalDoc: {
          title: 'Vodič za strance',
          holdUntilWritten: true,
          blocks: [{ items: [{ answer: '[PLACEHOLDER] ko prijavljuje boravak' }] }],
        },
      }),
    ).rejects.toThrow(/PLACEHOLDER/);
  });

  it('leaves every other page alone', async () => {
    await expect(
      call(noPlaceholderWhenPublished, {
        data: {
          _status: 'published',
          title: 'Predaja kancelarije',
          blocks: [{ items: [{ text: '[PLACEHOLDER] uslovi i naknada' }] }],
        },
      }),
    ).resolves.toBeTruthy();
  });
});

describe('a training with nothing behind the button', () => {
  const req = (published: number) =>
    ({
      payload: { count: () => Promise.resolve({ totalDocs: published }) },
    }) as unknown as Args['req'];

  it('cannot be published', async () => {
    await expect(
      call(trainingNeedsALesson, {
        data: { _status: 'published' },
        originalDoc: { id: 3 },
        req: req(0),
      }),
    ).rejects.toThrow(/lekciju/);
  });

  it('can be published once one lesson is out', async () => {
    await expect(
      call(trainingNeedsALesson, {
        data: { _status: 'published' },
        originalDoc: { id: 3 },
        req: req(1),
      }),
    ).resolves.toBeTruthy();
  });

  it('can be published with no lesson when it says it has not started', async () => {
    await expect(
      call(trainingNeedsALesson, {
        data: { _status: 'published', comingSoon: true },
        originalDoc: { id: 3 },
        req: req(0),
      }),
    ).resolves.toBeTruthy();
  });

  it('leaves a draft alone', async () => {
    await expect(
      call(trainingNeedsALesson, {
        data: { _status: 'draft' },
        originalDoc: { id: 3 },
        req: req(0),
      }),
    ).resolves.toBeTruthy();
  });
});

describe('a sentence with a fact nobody has confirmed', () => {
  const page = {
    title: 'Likvidacija',
    blocks: [{ blockType: 'faq', items: [{ answer: 'Rok je [PROVERITI: 60 dana] od upisa.' }] }],
  };

  it('stops the page, even where the box for a finished page is not ticked', async () => {
    await expect(
      call(noPlaceholderWhenPublished, { data: { _status: 'published', ...page } }),
    ).rejects.toThrow(/PROVERITI: 60 dana/);
  });

  it('is found in the document when the save does not carry the field', async () => {
    await expect(
      call(noPlaceholderWhenPublished, {
        data: { _status: 'published' },
        originalDoc: { id: 7, ...page },
      }),
    ).rejects.toThrow(/PROVERITI/);
  });

  it('is found in a language that is not open on the screen', async () => {
    const asked: string[] = [];
    const req = {
      locale: 'sr',
      payload: {
        findByID: async ({ locale }: { locale: string }) => {
          asked.push(locale);
          return locale === 'en'
            ? { id: 7, blocks: [{ text: 'Within 60 days [PROVERITI].' }] }
            : {};
        },
      },
    } as unknown as Args['req'];
    await expect(
      call(noPlaceholderWhenPublished, {
        data: { _status: 'published', title: 'Likvidacija', blocks: [] },
        originalDoc: { id: 7 },
        req,
      }),
    ).rejects.toThrow(/„en”/);
    expect(asked).toEqual(['en']);
  });

  it('may be saved as a draft, and may be named in a note to the admin', async () => {
    await expect(
      call(noPlaceholderWhenPublished, { data: { _status: 'draft', ...page } }),
    ).resolves.toBeTruthy();
    await expect(
      call(noPlaceholderWhenPublished, {
        data: { _status: 'published', title: 'Gotovo', reviewNote: 'Obrisao sam [PROVERITI].' },
      }),
    ).resolves.toBeTruthy();
  });
});

describe('reading the other language', () => {
  it('never hands over the request, which would change the language of the save', async () => {
    const given: unknown[] = [];
    const req = {
      locale: 'sr',
      transactionID: 7,
      payload: {
        // What Payload does with a request it is given along with a locale.
        findByID: async (args: { locale: string; req: { locale?: string } }) => {
          given.push(args.req);
          args.req.locale = args.locale;
          return { title: 'A finished title' };
        },
      },
    };
    await call(noPlaceholderWhenPublished, {
      data: { _status: 'published', title: 'Gotov naslov' },
      originalDoc: { id: 1 },
      collection: { slug: 'pages' },
      req,
    } as unknown as Partial<Args>);

    expect(given).toHaveLength(1);
    expect(given[0]).toMatchObject({ transactionID: 7 });
    expect(req.locale).toBe('sr');
  });
});

describe('a document nobody has read yet', () => {
  const note = '[PLACEHOLDER] pročitati pre objave';
  const draft = { _status: 'draft', placeholderNote: note };

  it('is not published while the note stands', async () => {
    await expect(
      call(readBeforePublishing, { data: { _status: 'published' }, originalDoc: draft }),
    ).rejects.toThrow(/niko nije pročitao/);
  });

  it('is published once the note is taken off', async () => {
    await expect(
      call(readBeforePublishing, {
        data: { _status: 'published', placeholderNote: '' },
        originalDoc: draft,
      }),
    ).resolves.toBeTruthy();
  });

  it('is no obstacle for one that was already public', async () => {
    await expect(
      call(readBeforePublishing, {
        data: { _status: 'published', title: 'Nov naslov' },
        originalDoc: { _status: 'published', placeholderNote: note },
      }),
    ).resolves.toBeTruthy();
  });
});
