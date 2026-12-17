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

describe('a page with the seed marker still in it', () => {
  it('is refused when it is published', async () => {
    await expect(
      call(noPlaceholderWhenPublished, {
        data: { _status: 'published', blocks: [{ heading: '[PLACEHOLDER] napiši ovo' }] },
      }),
    ).rejects.toThrow(/PLACEHOLDER/);
  });

  it('is saved happily as a draft', async () => {
    await expect(
      call(noPlaceholderWhenPublished, {
        data: { _status: 'draft', blocks: [{ heading: '[PLACEHOLDER] napiši ovo' }] },
      }),
    ).resolves.toBeTruthy();
  });

  it("does not count the admin's own note, which is where the marker belongs", async () => {
    await expect(
      call(noPlaceholderWhenPublished, {
        data: {
          _status: 'published',
          placeholderNote: '[PLACEHOLDER] seed strana',
          blocks: [{ heading: 'Gotov tekst' }],
        },
      }),
    ).resolves.toBeTruthy();
  });

  it('finds the marker however deep it is', async () => {
    await expect(
      call(noPlaceholderWhenPublished, {
        data: {
          _status: 'published',
          blocks: [{ items: [{ card: { text: 'ovde je [PLACEHOLDER]' } }] }],
        },
      }),
    ).rejects.toThrow(/PLACEHOLDER/);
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
