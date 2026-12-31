import type { CollectionBeforeValidateHook, PayloadRequest } from 'payload';
import { PLACEHOLDER_MARK, VERIFY_MARK, isUnread } from '@/lib/blocks/placeholders';
import { LOCALES } from '@/lib/i18n/locales';
import { refused } from './refuse';

/**
 * What must be true before something goes live.
 *
 * The admin is where a mistake is cheap to fix and the page is where it is
 * expensive, so the refusals happen here, with a sentence that says what to
 * do rather than what went wrong.
 */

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

/** Notes for the admin, which no visitor sees whatever they say. */
const NOTES = ['placeholderNote', 'reviewNote'];

/**
 * The first `[PROVERITI` anywhere in the document, in any of its languages.
 *
 * Unlike the seed's marker this one is never fine inside a section. The
 * sentence around it is finished and reads as true, and the page filter
 * would drop the whole of it, so a page published with one has a hole where
 * its most important paragraph was. Publishing is for every language at
 * once, so the ones that are not open on the screen are read as well.
 */
async function unconfirmed(
  whole: Record<string, unknown>,
  collection: string,
  req: PayloadRequest | undefined,
): Promise<{ text: string; locale: string | null } | null> {
  const inText = (row: Record<string, unknown>) =>
    strings(Object.fromEntries(Object.entries(row).filter(([key]) => !NOTES.includes(key)))).find(
      (text) => text.includes(VERIFY_MARK),
    );

  const here = inText(whole);
  if (here) return { text: here, locale: null };
  if (!req?.payload || !whole.id) return null;

  for (const locale of LOCALES) {
    if (locale === req.locale) continue;
    const other = (await req.payload
      .findByID({
        collection: collection as never,
        id: whole.id as number,
        locale,
        fallbackLocale: false,
        depth: 0,
        draft: true,
        overrideAccess: true,
        // Never the request itself. A call that names a language sets it on
        // the request it is given, and the save this hook belongs to would
        // go on in that language: Serbian text written down as English.
        // The transaction is all this read needs from it.
        req: { transactionID: req.transactionID } as PayloadRequest,
      })
      .catch(() => null)) as Record<string, unknown> | null;
    const text = other ? inText(other) : undefined;
    if (text) return { text, locale };
  }
  return null;
}

/**
 * A drafted document goes live only when somebody has read it and taken the
 * note off. A contract is signed the way it was printed, so here the note is
 * more than a reminder. What was already public with a note stays editable.
 */
export const readBeforePublishing: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  const row = data as Record<string, unknown> | undefined;
  const before = originalDoc as Record<string, unknown> | undefined;
  if (row?._status !== 'published' || before?._status !== 'draft') return data;
  const note = 'placeholderNote' in row ? row.placeholderNote : before.placeholderNote;
  if (typeof note === 'string' && note.includes(PLACEHOLDER_MARK)) {
    throw refused(
      'Ovaj tekst još niko nije pročitao. Pročitajte ga, obrišite polje ' +
        '„Tekst još nije pročitan”, pa objavite.',
    );
  }
  return data;
};

export const noPlaceholderWhenPublished: CollectionBeforeValidateHook = async ({
  data,
  originalDoc,
  collection,
  req,
}) => {
  const row = data as Record<string, unknown> | undefined;
  if (!row || row._status !== 'published') return data;

  const whole = { ...(originalDoc ?? {}), ...row } as Record<string, unknown>;
  const own = Object.fromEntries(Object.entries(whole).filter(([key]) => OWN_WORDS.includes(key)));

  const found = strings(own).filter(isUnread);
  if (found.length) {
    throw refused(
      `Naslov ili opis za pretraživače još nosi ${PLACEHOLDER_MARK}: ` +
        `„${found[0]?.slice(0, 120) ?? ''}”. Napišite ga, pa objavite. ` +
        'Oznaka unutar sekcija je u redu: nju posetilac ne vidi, vidi se samo u adminu.',
    );
  }

  const open = await unconfirmed(whole, collection?.slug ?? '', req);
  if (open) {
    const at = open.text.indexOf(VERIFY_MARK);
    throw refused(
      `U tekstu${open.locale ? ` na jeziku „${open.locale}”` : ''} još stoji podatak koji treba ` +
        `proveriti: „${open.text.slice(at, at + 140)}”. Potvrdite ga i obrišite oznaku ` +
        'zajedno sa zagradom, pa objavite.',
    );
  }

  if (whole.holdUntilWritten === true) {
    const inside = strings(whole.blocks).filter(isUnread);
    if (inside.length) {
      throw refused(
        'Ova strana je označena kao „ne objavljuj dok nije napisana”, a u sekcijama ' +
          `još stoji ${PLACEHOLDER_MARK}: „${inside[0]?.slice(0, 120) ?? ''}”. ` +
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
    throw refused(
      'Ova obuka nema nijednu objavljenu lekciju, pa bi strana vodila u prazno. ' +
        'Objavite bar jednu lekciju, ili čuvajte obuku kao nacrt, ili je označite kao „uskoro” da nosi listu čekanja.',
    );
  }

  return data;
};
