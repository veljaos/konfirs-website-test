import type { Payload } from 'payload';
import { importWishes } from '../../src/lib/content-sheet/apply';
import { gatherRows, type SheetRow } from '../../src/lib/content-sheet/rows';
import { tidy, type Wish } from '../../src/lib/content-sheet/workbook';
import { DEFAULT_LOCALE, type Locale } from '../../src/lib/i18n/locales';
import type { SiteKey } from '../../src/lib/site';
import { LJILJANA } from '../../src/lib/people';
import { SEEDED_SYNONYMS } from '../../src/lib/search/meili';
import list from './round-eleven-copy.json';

/**
 * One-time: the corrected sentences of round eleven, on a database that
 * already holds the old ones.
 *
 * The list is `round-eleven-copy.json`: every text the seed changed in this
 * round, the seventy-five Veljko sent among them. A row is found by the
 * document, the field, the language and the old text, never by an id, and
 * it is written through the same importer as `pnpm content:import`. So a
 * sentence somebody has rewritten in the meantime stays theirs, and is
 * printed with the one it would have become.
 *
 * Safe to run twice: the second time there is no old text to find.
 */
export interface Correction {
  site: SiteKey;
  collection: string;
  document: string;
  field: string;
  /** `null` where the field is the same in every language. */
  locale: Locale | null;
  old: string;
  new: string;
}

export const corrections = list as Correction[];

/** "Knjigovodstvo  /knjigovodstvo" by its address, or by its name without one. */
const nameOf = (title: string) => title.split('  /').at(-1)!;
const lastStep = (field: string) =>
  field
    .replace(/\[[^\]]*\]/g, '')
    .split('.')
    .at(-1);

export type Found =
  | { state: 'ready' | 'same'; row: SheetRow }
  | { state: 'changed'; row: SheetRow }
  | { state: 'missing' };

export function find(rows: SheetRow[], one: Correction): Found {
  const mine = rows.filter(
    (row) =>
      row.collection === one.collection &&
      row.site === one.site &&
      row.locale === one.locale &&
      nameOf(row.title) === nameOf(one.document),
  );
  const at = mine.find((row) => row.path === one.field);
  if (at && tidy(at.leaf.text) === tidy(one.old)) return { state: 'ready', row: at };
  if (at && tidy(at.leaf.text) === tidy(one.new)) return { state: 'same', row: at };
  // The section may have been moved since: the same words in a field of the
  // same name, if there is exactly one.
  const moved = mine.filter(
    (row) => tidy(row.leaf.text) === tidy(one.old) && lastStep(row.path) === lastStep(one.field),
  );
  if (moved.length === 1) return { state: 'ready', row: moved[0]! };
  return at?.leaf.text ? { state: 'changed', row: at } : { state: 'missing' };
}

export async function roundElevenCopy(payload: Payload): Promise<void> {
  const rows = await gatherRows(payload);
  if (!rows.some((row) => row.collection === 'pages')) return;

  await membership(payload);
  await imejl(payload);

  const wishes: Wish[] = [];
  let same = 0;
  corrections.forEach((one, index) => {
    const found = find(rows, one);
    if (found.state === 'same') {
      same += 1;
      return;
    }
    if (found.state === 'missing') {
      console.log(`  nema više: ${one.document} ${one.field} [${one.locale ?? 'svi'}]`);
      return;
    }
    if (found.state === 'changed') {
      console.log(`  ostaje kako jeste, izmenjeno u adminu: ${one.document} ${one.field}`);
      console.log(`      sada:    ${tidy(found.row.leaf.text).slice(0, 200)}`);
      console.log(`      trebalo: ${one.new.slice(0, 200)}`);
      return;
    }
    wishes.push({
      tab: 'round-eleven-copy',
      line: index + 1,
      collection: one.collection,
      id: found.row.id,
      path: found.row.path,
      locale: one.locale,
      current: tidy(found.row.leaf.text),
      next: one.new,
    });
  });

  const outcomes = await importWishes(payload, wishes, { dryRun: false });
  for (const one of outcomes.filter((outcome) => outcome.state === 'refused')) {
    console.log(`  odbijeno: ${one.wish.collection} ${one.wish.path}: ${one.notes.join(', ')}`);
  }
  const written = outcomes.filter((outcome) => outcome.state === 'ready').length;
  console.log(`  ispravljeno ${String(written)}, već tačno ${String(same)}`);
}

/** One word on the site, and every other spelling of it in the search. */
async function imejl(payload: Payload): Promise<void> {
  const known = await payload.count({
    collection: 'searchSynonyms',
    where: { term: { equals: 'imejl' } },
    overrideAccess: true,
  });
  if (known.totalDocs) return;
  await payload.create({
    collection: 'searchSynonyms',
    data: { term: 'imejl', synonyms: SEEDED_SYNONYMS['imejl']!.join(', '), both: true },
    overrideAccess: true,
  });
  console.log('  sinonimi: imejl i svi stari oblici');
}

/** Ljiljana's number, on her own row and nowhere else. */
async function membership(payload: Payload): Promise<void> {
  const { docs } = await payload.find({
    collection: 'authors',
    where: { name: { equals: LJILJANA.name } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });
  const licenses = [{ name: 'Ovlašćeni računovođa', number: LJILJANA.membership }];
  if (!docs[0]) {
    await payload.create({
      collection: 'authors',
      data: { name: LJILJANA.name, title: LJILJANA.accountant, licenses } as never,
      locale: DEFAULT_LOCALE,
      overrideAccess: true,
    });
    console.log('  Ljiljana Odžić: upisan članski broj');
  } else if (!docs[0].licenses?.some((one) => one.number)) {
    await payload.update({
      collection: 'authors',
      id: docs[0].id,
      data: { licenses },
      overrideAccess: true,
    });
    console.log('  Ljiljana Odžić: upisan članski broj');
  }
}
