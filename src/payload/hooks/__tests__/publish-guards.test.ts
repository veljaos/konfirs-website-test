import { describe, expect, it } from 'vitest';
import type { CollectionBeforeValidateHook } from 'payload';
import { noPlaceholderWhenPublished, trainingNeedsALesson } from '../publish-guards';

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
