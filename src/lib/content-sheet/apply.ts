import type { Payload } from 'payload';
import { markRead } from '../payload/unread';
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/lib/i18n/locales';
import { leavesOf, writeAt, type FieldLike } from './fields';
import { VERIFY_MARK } from '@/lib/blocks/placeholders';
import { fromPlain } from './rich-text';
import { readNumber, writeNumber } from './numbers';
import { COLLECTIONS, fieldsOf, isGlobal, readDoc, type Doc } from './rows';
import { tidy, type Wish } from './workbook';
import { isHere, locateAll, siteRow } from './locate';
import { importPrices, PRICES } from './price-rows';

export interface Outcome {
  wish: Wish;
  state: 'ready' | 'same' | 'refused';
  /** Why not, or what the new text cannot carry over. */
  notes: string[];
  /** What stands there now. Differs from `wish.current` when somebody changed it. */
  found: string | null;
  /** The round of ours that changed the text after the export. */
  round?: number;
}

/** A text we changed ourselves after the export went out, and in which round. */
export interface Rewritten {
  round: number;
  collection: string;
  /** Empty where the field is one for every language. */
  locale: string | null;
  old: string;
  new: string;
}

/** A field a round took away, or whose texts it put in another order. */
export interface Reshaped {
  round: number;
  collection: string;
  locale: string | null;
  path: RegExp;
}

/** Everything of ours that happened to the texts after an export. */
export interface OurChanges {
  texts: Rewritten[];
  places: Reshaped[];
}

const NO_CHANGES: OurChanges = { texts: [], places: [] };

/**
 * Where the section went, when another one was put in front of it.
 *
 * The path of a field counts the sections, so one new section moves all that
 * follow. With exactly one of its kind on the page there is no doubt which
 * it was, and the text itself is still compared before anything is written.
 */
function followed(path: string, paths: Iterable<string>): string {
  const [, , type] = /^blocks\[(\d+):(\w+)\]/.exec(path) ?? [];
  if (!type) return path;
  const places = new Set<string>();
  for (const one of paths) {
    const [head, , kind] = /^blocks\[(\d+):(\w+)\]/.exec(one) ?? [];
    if (head && kind === type) places.add(head);
  }
  const [only] = places;
  return only && places.size === 1 ? path.replace(/^blocks\[\d+:\w+\]/, only) : path;
}

/**
 * The round that changed this text, if it was one of ours.
 *
 * A refused row reads the same whether an editor or a round changed the
 * text, and they ask for different things: one is a question for the
 * editor, the other a row to be written again over our own correction.
 */
function roundOf(wish: Wish, found: string, ours: OurChanges): number | null {
  const was = tidy(wish.current);
  const is = tidy(found);
  const hit = ours.texts.find(
    (one) =>
      one.collection === wish.collection &&
      (one.locale === null || one.locale === localeOf(wish)) &&
      was.includes(tidy(one.old)) &&
      is.includes(tidy(one.new)),
  );
  return hit?.round ?? placeOfOurs(wish, ours);
}

const placeOfOurs = (wish: Wish, ours: OurChanges): number | null =>
  ours.places.find(
    (one) =>
      one.collection === wish.collection &&
      (one.locale === null || one.locale === localeOf(wish)) &&
      one.path.test(wish.path),
  )?.round ?? null;

const localeOf = (wish: Wish): Locale => wish.locale ?? DEFAULT_LOCALE;
const groupOf = (wish: Wish) => `${wish.collection}#${String(wish.id)}#${localeOf(wish)}`;
const placeOf = (wish: Wish) => `${groupOf(wish)}#${wish.path}`;

/** The new text the way the field keeps it: an amount in digits. */
function asKept(wish: Wish, kind: string): string {
  if (kind !== 'number') return wish.next;
  const number = readNumber(wish.next);
  return number === null ? wish.next : writeNumber(number);
}

/**
 * Put the wishes for one document into it, and say what happened to each.
 *
 * The document is changed in place and nothing is written: the dry run and
 * the real one go through the same lines, so what the first prints is what
 * the second does.
 */
export function fill(
  collection: string,
  fields: FieldLike[],
  doc: Doc,
  wishes: Wish[],
  ours: OurChanges = NO_CHANGES,
): Outcome[] {
  const leaves = new Map(leavesOf(collection, fields, doc).map((leaf) => [leaf.path, leaf]));

  return wishes.map((asked) => {
    const wish = leaves.has(asked.path)
      ? asked
      : { ...asked, path: followed(asked.path, leaves.keys()) };
    const leaf = leaves.get(wish.path);
    const refused = (note: string): Outcome => ({
      wish,
      state: 'refused',
      notes: [note],
      found: leaf ? leaf.text : null,
    });

    if (!leaf) {
      const round = placeOfOurs(wish, ours);
      return round === null
        ? refused('ovog polja više nema: sekcija je obrisana ili premeštena')
        : { ...refused(`ovo polje je ukinuto u rundi ${String(round)}, posle izvoza`), round };
    }
    if (leaf.locked) return refused(`samo za čitanje: ${leaf.locked}`);
    if (tidy(leaf.text) !== wish.current) {
      // The same file imported twice, or somebody typed the same thing.
      if (tidy(leaf.text) === asKept(wish, leaf.kind)) {
        return { wish, state: 'same', notes: [], found: leaf.text };
      }
      const round = roundOf(wish, leaf.text, ours);
      return round === null
        ? refused('tekst je promenjen posle izvoza')
        : { ...refused(`tekst je promenjen u rundi ${String(round)}, posle izvoza`), round };
    }
    if (asKept(wish, leaf.kind) === wish.current)
      return { wish, state: 'same', notes: [], found: leaf.text };

    // The save would refuse the whole document for it, and the dry run
    // should already say so.
    if (doc._status === 'published' && wish.next.includes(VERIFY_MARK)) {
      return refused(`strana je objavljena, a u tekstu stoji ${VERIFY_MARK}`);
    }

    let value: unknown = asKept(wish, leaf.kind);
    let notes: string[] = [];
    if (leaf.kind === 'number') {
      value = readNumber(wish.next);
      if (value === null) return refused(`„${wish.next}” nije broj`);
    } else if (leaf.kind === 'rich') {
      const place = valueAt(doc, wish.path);
      const back = fromPlain(wish.next, place);
      value = back.value;
      notes = back.lost.map((one) => `gubi se ${one}`);
    }
    if (!writeAt(doc, wish.path, value)) return refused('ovog mesta više nema');
    return { wish, state: 'ready', notes, found: leaf.text };
  });
}

function valueAt(doc: Doc, path: string): unknown {
  let here: unknown = doc;
  for (const step of path.split('.')) {
    const [, name, place] = /^([^[\]]+)(?:\[(\d+)[^\]]*\])?$/.exec(step) ?? [];
    here = (here as Doc | undefined)?.[name ?? ''];
    if (place !== undefined) here = (here as unknown[] | undefined)?.[Number(place)];
  }
  return here;
}

/** One field filled in on two tabs: the same words count once, different ones not at all. */
function settle(wishes: Wish[]): { clear: Wish[]; clash: Outcome[] } {
  const byPlace = new Map<string, Wish[]>();
  for (const wish of wishes) {
    const place = placeOf(wish);
    byPlace.set(place, [...(byPlace.get(place) ?? []), wish]);
  }
  const clear: Wish[] = [];
  const clash: Outcome[] = [];
  for (const list of byPlace.values()) {
    if (new Set(list.map((wish) => wish.next)).size === 1) clear.push(list[0]!);
    else {
      const where = list.map((wish) => `${wish.tab}, red ${String(wish.line)}`).join(' i ');
      clash.push(
        ...list.map((wish): Outcome => ({
          wish,
          state: 'refused',
          notes: [`dva različita nova teksta za isto polje: ${where}`],
          found: wish.current,
        })),
      );
    }
  }
  return { clear, clash };
}

export async function importWishes(
  payload: Payload,
  asked: Wish[],
  options: {
    dryRun: boolean;
    ours?: OurChanges;
    read?: boolean;
    /** The mark of the database the table came from, or `here` when that is this one. */
    database?: string | null;
  },
): Promise<Outcome[]> {
  const outcomes: Outcome[] = await importPrices(
    payload,
    asked.filter((wish) => wish.collection === PRICES),
    { dryRun: options.dryRun, here: await isHere(payload, options.database ?? null) },
  );
  const wishes = asked.filter((wish) => wish.collection !== PRICES);
  const settings = wishes.some((wish) => wish.collection === 'siteSettings')
    ? await readDoc(payload, 'siteSettings', null, DEFAULT_LOCALE)
    : null;
  const placed: Wish[] = [];
  for (const { wish, found } of await locateAll(payload, wishes, options.database ?? null)) {
    if (found.refused) {
      outcomes.push({ wish, state: 'refused', notes: [found.refused], found: null });
    } else if (wish.collection === 'siteSettings') {
      placed.push({ ...wish, path: siteRow(wish.path, wish.site, settings) });
    } else placed.push(wish);
  }
  const { clear, clash } = settle(placed);
  outcomes.push(...clash);

  const groups = new Map<string, Wish[]>();
  for (const wish of clear) {
    const known = isGlobal(wish.collection)
      ? wish.id === null
      : COLLECTIONS.some((one) => one.slug === wish.collection) && Number.isInteger(wish.id);
    if (!known || !LOCALES.includes(localeOf(wish))) {
      outcomes.push({
        wish,
        state: 'refused',
        notes: ['zbirka, ID ili jezik nije onaj iz izvoza'],
        found: null,
      });
      continue;
    }
    groups.set(groupOf(wish), [...(groups.get(groupOf(wish)) ?? []), wish]);
  }

  for (const list of groups.values()) {
    const { collection, id } = list[0]!;
    const locale = localeOf(list[0]!);
    const doc = await readDoc(payload, collection, id, locale);
    if (!doc) {
      outcomes.push(
        ...list.map((wish): Outcome => ({
          wish,
          state: 'refused',
          notes: ['dokument je obrisan'],
          found: null,
        })),
      );
      continue;
    }
    const done = fill(collection, fieldsOf(payload, collection), doc, list, options.ours);
    const ready = done.filter((one) => one.state === 'ready');
    if (ready.length && !options.dryRun) {
      try {
        await save(payload, collection, id, locale, doc, ready);
        // Somebody sat with this document and wrote in it.
        if (options.read && id !== null) await markRead(payload, collection, [id]);
      } catch (error) {
        // Payload's own reason: a missing required field, or a page that may
        // not be published with this text. The document stays as it was.
        const reason = describe(error);
        for (const one of ready) {
          one.state = 'refused';
          one.notes = [reason];
        }
      }
    }
    outcomes.push(...done);
  }
  return outcomes;
}

function describe(error: unknown): string {
  const { message, data } = error as {
    message?: string;
    data?: { errors?: { path?: string; message?: string }[] };
  };
  const fields = (data?.errors ?? []).map((one) => `${one.path ?? '?'}: ${one.message ?? ''}`);
  return [message ?? String(error), ...fields].join(' ');
}

async function save(
  payload: Payload,
  collection: string,
  id: number | null,
  locale: Locale,
  doc: Doc,
  ready: Outcome[],
): Promise<void> {
  // Only the fields that hold a change. The whole of each, because Payload
  // takes a list of sections as one value.
  const touched = new Set(ready.map((one) => /^[^.[]+/.exec(one.wish.path)![0]));
  const data: Doc = Object.fromEntries([...touched].map((name) => [name, doc[name]]));
  const how = { locale, depth: 0, overrideAccess: true } as const;

  if (id === null) {
    await payload.updateGlobal({ slug: collection as never, data: data as never, ...how });
    return;
  }
  const drafts = Boolean(
    payload.config.collections.find((one) => one.slug === collection)?.versions?.drafts,
  );
  // A draft stays a draft, over a live page or not. A live page is published
  // again in so many words, so that the checks before publishing are run.
  const draft = drafts && doc._status === 'draft';
  await payload.update({
    collection: collection as never,
    id,
    data: { ...data, ...(drafts ? { _status: draft ? 'draft' : 'published' } : {}) } as never,
    draft,
    ...how,
  });
}
