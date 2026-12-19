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
 * A page cannot go live with the seed's marker in the words that leave the
 * page: its title, and what a search engine is told about it.
 *
 * Inside the sections the marker is not only allowed, it is the point.
 * Veljko asked in round 2 for the unwritten lines to stay in the document
 * and be shown in the admin alone, and `lib/blocks/placeholders.ts` does
 * exactly that: a marked line is dropped, a marked row leaves its list, and
 * a section whose rows have all gone takes the heading with it. So a
 * visitor cannot read one, and refusing to publish because of one would
 * mean refusing to publish a page that is correct.
 *
 * The title, the slug and the SEO text are the exception, and the reason
 * for this hook. They never pass through that filter: they go into the
 * browser tab, into a search result and into the sitemap, where nothing
 * hides them. A page whose own name is still a note to ourselves is not a
 * page that should be live.
 */
const OWN_WORDS = ['title', 'slug', 'seo'];

export const noPlaceholderWhenPublished: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  const row = data as Record<string, unknown> | undefined;
  if (!row || row._status !== 'published') return data;

  const whole = { ...(originalDoc ?? {}), ...row } as Record<string, unknown>;
  const own = Object.fromEntries(Object.entries(whole).filter(([key]) => OWN_WORDS.includes(key)));

  const found = strings(own).filter((text) => text.includes(PLACEHOLDER));
  if (found.length) {
    throw new Error(
      `Naslov ili opis za pretraživače još nosi ${PLACEHOLDER}: ` +
        `„${found[0]?.slice(0, 120) ?? ''}”. Napišite ga, pa objavite. ` +
        'Oznaka unutar sekcija je u redu: nju posetilac ne vidi, vidi se samo u adminu.',
    );
  }

  if (whole.holdUntilWritten === true) {
    const inside = strings(whole.blocks).filter((text) => text.includes(PLACEHOLDER));
    if (inside.length) {
      throw new Error(
        'Ova strana je označena kao „ne objavljuj dok nije napisana”, a u sekcijama ' +
          `još stoji ${PLACEHOLDER}: „${inside[0]?.slice(0, 120) ?? ''}”. ` +
          'Napišite sve odeljke, pa objavite. Ako strana sme da ide napolje i ovakva, ' +
          'skinite štiklu sa te oznake u desnoj koloni.',
      );
    }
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
