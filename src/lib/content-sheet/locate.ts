import type { Payload } from 'payload';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { SITE_KEYS, type SiteKey } from '@/lib/site';
import { leavesOf, type FieldLike } from './fields';
import { COLLECTIONS, isGlobal, fieldsOf, siteOf, titleOf, type Doc } from './rows';
import { tidy, type Wish } from './workbook';

/**
 * Which document of this database a row of the table means.
 *
 * The number in the table is the number it had where the table was made. Two
 * databases seeded in a different order give one number to two documents, so
 * a row is found by what it says about itself, its site, its collection and
 * its address, and the number only decides between namesakes in the database
 * the table came from.
 */
export interface Found {
  id: number | null;
  /** Said when it is not the number written in the table. */
  note?: string;
  refused?: string;
}

/** `Naslov  /adresa`, as the export writes it. */
const TITLE = /^(.*?)(?: {2}\/(\S+))?$/s;

/** The name the export gives a document that has none: it says only a number. */
const unnamed = (collection: string, title: string) =>
  new RegExp(`^${collection} \\d+$`).test(title);

export function locate(
  wish: Wish,
  docs: Doc[],
  fields: FieldLike[],
  same: boolean,
  otherwise: SiteKey = 'www',
): Found {
  const hinted = docs.find((doc) => doc.id === wish.id);
  // The very database it came from. An address may have changed since.
  if (same) return hinted ? { id: wish.id } : { id: null, refused: 'dokument je obrisan' };

  const here = docs.filter((doc) => siteOf(doc.site, otherwise) === (wish.site ?? otherwise));
  const [, name = '', slug = ''] = TITLE.exec(wish.title) ?? [];
  const called = (doc: Doc) => TITLE.exec(titleOf(doc, ''))?.[1] ?? '';

  let left = slug ? here.filter((doc) => doc.slug === slug) : [];
  // An address that has moved since, or a document without one.
  if (!left.length && name && !unnamed(wish.collection, name)) {
    left = here.filter((doc) => tidy(called(doc)) === tidy(name));
  }
  if (!left.length && unnamed(wish.collection, name)) left = here;

  if (left.length > 1) {
    // Namesakes. The one that says what the table says it said.
    left = left.filter((doc) =>
      leavesOf(wish.collection, fields, doc).some(
        (leaf) => leaf.path === wish.path && tidy(leaf.text) === wish.current,
      ),
    );
    if (left.length > 1) {
      return { id: null, refused: `ovakvih redova ima ${String(left.length)}, ne zna se koji je` };
    }
  }
  const [one] = left;
  if (!one) {
    return { id: null, refused: `nema dokumenta „${wish.title}” na ovom sajtu` };
  }
  const id = one.id as number;
  return id === wish.id
    ? { id }
    : { id, note: `u tabeli piše broj ${String(wish.id)}, a ovde je ${String(id)}` };
}

/** The five sites are one document with five rows, and the rows have an order too. */
export function siteRow(path: string, site: SiteKey | null, doc: Doc | null): string {
  if (!site || !/^sites\[\d+\]/.test(path)) return path;
  const place = ((doc?.sites ?? []) as Doc[]).findIndex((one) => one.site === site);
  return place < 0 ? path : path.replace(/^sites\[\d+\]/, `sites[${String(place)}]`);
}

/** For rows read out of this database a moment ago: their numbers are right. */
export const HERE = 'here';

/** Whether the table was made from this very database. */
export const isHere = async (payload: Payload, database: string | null): Promise<boolean> =>
  database === HERE || (database !== null && database === (await databaseMark(payload)));

/** Every wish with the number its document has here. */
export async function locateAll(
  payload: Payload,
  wishes: Wish[],
  database: string | null,
): Promise<{ wish: Wish; found: Found }[]> {
  const same = await isHere(payload, database);
  const known = new Map<string, Doc[]>();
  const out: { wish: Wish; found: Found }[] = [];

  for (const wish of wishes) {
    const entry = COLLECTIONS.find((one) => one.slug === wish.collection);
    if (isGlobal(wish.collection) || !entry || !SITE_KEYS.includes(wish.site ?? 'www')) {
      out.push({ wish, found: { id: wish.id } });
      continue;
    }
    const locale = wish.locale ?? DEFAULT_LOCALE;
    const key = `${wish.collection}#${locale}`;
    if (!known.has(key)) {
      const find = async (one: typeof locale) =>
        (
          await payload.find({
            collection: wish.collection as never,
            locale: one,
            fallbackLocale: false,
            depth: 0,
            draft: true,
            limit: 0,
            pagination: false,
            overrideAccess: true,
          })
        ).docs as unknown as Doc[];
      const rows = await find(locale);
      // Its name and address are the Serbian ones in every row of the table.
      const names =
        locale === DEFAULT_LOCALE
          ? null
          : new Map((await find(DEFAULT_LOCALE)).map((doc) => [doc.id, doc]));
      known.set(key, names ? rows.map((doc) => named(doc, names.get(doc.id))) : rows);
    }
    const fields = fieldsOf(payload, wish.collection);
    const found = locate(wish, known.get(key)!, fields, same, entry.site);
    out.push({ wish: { ...wish, id: found.id ?? wish.id }, found });
  }
  return out;
}

const NAMED = ['title', 'name', 'term', 'person', 'filename', 'slug'];

/**
 * An English document under its Serbian name. Its own words stay readable
 * under their paths only where they are not the name itself, and a namesake
 * is told apart by a text, never by its title.
 */
function named(doc: Doc, serbian: Doc | undefined): Doc {
  if (!serbian) return doc;
  return { ...doc, ...Object.fromEntries(NAMED.map((key) => [key, serbian[key]])) };
}

/**
 * What tells one database from another: the moment its first migration ran.
 * A copy restored from a backup keeps it, and keeps the numbers too.
 */
export async function databaseMark(payload: Payload): Promise<string | null> {
  const { docs } = await payload.find({
    collection: 'payload-migrations' as never,
    sort: 'createdAt',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const first = docs[0] as unknown as { createdAt?: string } | undefined;
  return first?.createdAt ? new Date(first.createdAt).toISOString() : null;
}
