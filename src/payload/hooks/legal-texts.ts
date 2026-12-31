import type {
  CollectionAfterChangeHook,
  CollectionBeforeDeleteHook,
  CollectionBeforeValidateHook,
} from 'payload';
import { hasPlaceholder } from '@/lib/blocks/placeholders';
import { isLegalKey } from '@/lib/legal/documents';
import { showLegalPages } from '@/lib/legal/publish';
import { namesIn } from '@/lib/legal/text';
import { legalValues } from '@/lib/legal/values';
import { calendarDay, today } from '@/lib/time/day';
import { refused } from './refuse';

type Row = Record<string, unknown>;

/** What a reader saw. The internal source and the review date are not in it. */
const words = (row: Row): string =>
  JSON.stringify([
    row.document ?? null,
    row.title ?? '',
    row.lead ?? '',
    row.changes ?? '',
    row.validFrom ? calendarDay(row.validFrom as string) : null,
    (Array.isArray(row.articles) ? (row.articles as Row[]) : []).map((one) => [
      one.heading ?? '',
      one.text ?? '',
    ]),
  ]);

const applied = (row: Row | undefined): boolean =>
  row?._status === 'published' &&
  (!row.validFrom || calendarDay(row.validFrom as string) <= today());

export const legalConfirmed: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  const row = data as Row | undefined;
  if (!row) return data;
  const was = originalDoc as Row | undefined;
  const next = { ...was, ...row };

  if (applied(was)) {
    if (words(next) !== words(was as Row) || next._status !== 'published') {
      throw refused(
        'Ova verzija već važi i neko ju je prihvatio, pa se ne menja. U meniju izaberite ' +
          '„Dupliraj”, ispravite kopiju i objavite je sa danom od kog važi.',
      );
    }
    return data;
  }
  if (next._status !== 'published') return data;

  const said = [next.title, next.lead, next.changes, next.articles];
  if (hasPlaceholder(said) || JSON.stringify(said).includes('[PLACEHOLDER')) {
    throw refused(
      'U tekstu još stoji mesto koje čeka podatak, sa oznakom [PLACEHOLDER] ili [PROVERITI. ' +
        'Upišite podatak i obrišite oznaku, pa objavite.',
    );
  }
  if (typeof next.placeholderNote === 'string' && next.placeholderNote.trim()) {
    throw refused(
      'Tekst još nije pročitan. Pročitajte ga, obrišite polje „Tekst još nije pročitan”, pa objavite.',
    );
  }
  if (next.validFrom && calendarDay(next.validFrom as string) < today()) {
    throw refused(
      'Verzija ne može da važi od dana koji je prošao. Izaberite današnji ili kasniji.',
    );
  }
  const values = await legalValues(req.payload, req);
  const unknown = namesIn(JSON.stringify(said)).filter((name) => !values[name]);
  if (unknown.length) {
    throw refused(
      `Za {{${unknown.join('}}, {{')}}} nema podatka u podešavanjima. Upišite ga tamo ili ispravite ime.`,
    );
  }
  if (!next.validFrom) row.validFrom = `${today()}T00:00:00.000Z`;
  row.values = values;
  return row;
};

export const legalKept: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const row = (await req.payload.findByID({
    collection: 'legalTexts',
    id,
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as Row;
  if (applied(row)) {
    throw refused('Verzija koja je važila ostaje, jer je neko prihvatio baš nju.');
  }
};

export const legalShown: CollectionAfterChangeHook = async ({ doc, req }) => {
  const row = doc as Row;
  if (row._status === 'published' && isLegalKey(row.document)) {
    await showLegalPages(req.payload, { req, only: row.document });
  }
  return doc;
};
