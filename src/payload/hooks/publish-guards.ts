import type { CollectionBeforeValidateHook } from 'payload';

/**
 * What must be true before something goes live.
 *
 * The admin is where a mistake is cheap to fix and the page is where it is
 * expensive, so the refusals happen here, with a sentence that says what to
 * do rather than what went wrong.
 */

/** The marker the seed leaves on text nobody has read yet. */
const PLACEHOLDER = '[PLACEHOLDER]';

/** Every string anywhere inside a document, however deep. */
function strings(value: unknown, depth = 0): string[] {
  if (depth > 8) return [];
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap((one) => strings(one, depth + 1));
  if (value && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).flatMap((one) =>
      strings(one, depth + 1),
    );
  }
  return [];
}

/**
 * A page, a post or anything else written in blocks cannot go live with the
 * seed's marker still in it.
 *
 * The marker means "nobody has read this yet", and the one place it is
 * useful is the admin. A visitor must never see it, and until now the only
 * thing stopping that was somebody remembering.
 */
export const noPlaceholderWhenPublished: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  const row = data as Record<string, unknown> | undefined;
  if (!row || row._status !== 'published') return data;

  // The note itself is where the marker belongs: it is the admin's own
  // reminder, and it is never rendered to anybody.
  const { placeholderNote: _note, ...rest } = { ...(originalDoc ?? {}), ...row } as Record<
    string,
    unknown
  >;

  const found = strings(rest).filter((text) => text.includes(PLACEHOLDER));
  if (found.length) {
    throw new Error(
      `Ovde još stoji ${PLACEHOLDER}: „${found[0]?.slice(0, 120) ?? ''}”. ` +
        'Napišite tekst, pa objavite. Dok stoji oznaka, strana ostaje nacrt.',
    );
  }

  return data;
};

/**
 * A training cannot be published without a lesson somebody can open.
 *
 * It can still be saved as a draft, and it can still be published as one
 * that has not started: a training with no published lesson and the waiting
 * list turned on is a page that says "javite mi kada počne", which is honest.
 * What is refused is the third case, a training that looks open and has
 * nothing behind the button.
 */
export const trainingNeedsALesson: CollectionBeforeValidateHook = async ({
  data,
  originalDoc,
  req,
  operation,
}) => {
  const row = data as Record<string, unknown> | undefined;
  if (!row || row._status !== 'published') return data;
  if (operation === 'create') return data;

  const id = (originalDoc as { id?: unknown } | undefined)?.id;
  if (!id) return data;

  // "Coming soon" is a published page on purpose: it carries the waiting
  // list. It is marked by the training having no lessons and saying so.
  if (row.comingSoon === true) return data;

  const lessons = await req.payload.count({
    collection: 'lessons',
    where: { and: [{ course: { equals: id } }, { _status: { equals: 'published' } }] },
    overrideAccess: true,
  });

  if (lessons.totalDocs === 0) {
    throw new Error(
      'Ova obuka nema nijednu objavljenu lekciju, pa bi strana vodila u prazno. ' +
        'Objavite bar jednu lekciju, ili čuvajte obuku kao nacrt, ili je označite kao „uskoro” da nosi listu čekanja.',
    );
  }

  return data;
};
