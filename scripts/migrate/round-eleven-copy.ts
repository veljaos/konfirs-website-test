import type { Payload } from 'payload';
import { HERE } from '../../src/lib/content-sheet/locate';
import { importWishes } from '../../src/lib/content-sheet/apply';
import { gatherRows, type SheetRow } from '../../src/lib/content-sheet/rows';
import { tidy, type Wish } from '../../src/lib/content-sheet/workbook';
import { DEFAULT_LOCALE, LOCALES, type Locale } from '../../src/lib/i18n/locales';
import { hasPlaceholder, isUnread } from '../../src/lib/blocks/placeholders';
import type { SiteKey } from '../../src/lib/site';
import { LJILJANA } from '../../src/lib/people';
import { ABOUT_HISTORY } from '../seed/pages/www';
import { ENGLISH_CHROME, englishWords } from '../seed/chrome-en';
import { linkEmploymentDocuments, seedCalculators, seedDocuments } from '../seed/content';
import { englishSummaries } from '../seed/programs';
import { EMPLOYMENT_DOCUMENTS } from '../seed/employment-documents';
import { seedStatutoryFigures } from '../seed/settings';
import { SEEDED_SYNONYMS } from '../../src/lib/search/words';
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
  await englishLabels(payload);
  await kpdv(payload);
  await aboutUs(payload);
  await seedStatutoryFigures(payload);
  await seedCalculators(payload, ['zatezna-kamata', 'otpremnina']);
  await seedDocuments(
    payload,
    EMPLOYMENT_DOCUMENTS.map((one) => one.slug),
  );
  await linkEmploymentDocuments(payload);
  await calculatorLinks(payload);
  await emptyPages(payload);
  await englishSummaries(payload);

  await applyCorrections(payload, rows, corrections, 'round-eleven-copy');
}

/** Write a list of corrections, and say which of them found another text. */
export async function applyCorrections(
  payload: Payload,
  rows: SheetRow[],
  list: Correction[],
  tab: string,
): Promise<void> {
  const wishes: Wish[] = [];
  let same = 0;
  list.forEach((one, index) => {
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
      tab,
      line: index + 1,
      site: found.row.site,
      title: found.row.title,
      collection: one.collection,
      id: found.row.id,
      path: found.row.path,
      locale: one.locale,
      current: tidy(found.row.leaf.text),
      next: one.new,
    });
  });

  const outcomes = await importWishes(payload, wishes, { dryRun: false, database: HERE });
  for (const one of outcomes.filter((outcome) => outcome.state === 'refused')) {
    console.log(`  odbijeno: ${one.wish.collection} ${one.wish.path}: ${one.notes.join(', ')}`);
  }
  const written = outcomes.filter((outcome) => outcome.state === 'ready').length;
  console.log(`  ispravljeno ${String(written)}, već tačno ${String(same)}`);
}

/**
 * The English words of the menus and footers, put on the links they name.
 *
 * They were laid down by position, and rows were added above them later, so
 * "Consulting" stood on the link for closing a company. Only a label that is
 * one of our own drafts, or still Serbian, is moved: a word somebody typed
 * stays.
 */
async function englishLabels(payload: Payload): Promise<void> {
  type Row = Record<string, unknown>;
  const read = async (locale: Locale) =>
    (
      (await payload.findGlobal({
        slug: 'siteSettings',
        locale,
        fallbackLocale: false,
        depth: 0,
        overrideAccess: true,
      })) as unknown as { sites?: Row[] }
    ).sites ?? [];
  const [serbian, english] = [await read('sr'), await read('en')];
  const list = (value: unknown) => (Array.isArray(value) ? (value as Row[]) : []);
  const linksOf = (site: Row | undefined) => [
    ...list(site?.nav),
    ...list(site?.footerColumns).flatMap((column) => list(column.links)),
  ];
  // Written at all: an English frame nobody has started stays Serbian.
  if (!english.some((site) => linksOf(site).some((link) => link.label))) return;

  let moved = 0;
  english.forEach((site, index) => {
    const draft = ENGLISH_CHROME.find((entry) => entry.site === site.site);
    if (!draft) return;
    const words = englishWords(draft);
    const ours = new Set(words.values());
    const inSerbian = new Map(linksOf(serbian[index]).map((link) => [link.id, link.label]));
    for (const link of linksOf(site)) {
      const wanted = words.get(String(link.href));
      const untouched =
        !link.label || ours.has(String(link.label)) || link.label === inSerbian.get(link.id);
      if (!wanted || wanted === link.label || !untouched) continue;
      link.label = wanted;
      moved += 1;
    }
  });
  if (!moved) return;
  await payload.updateGlobal({
    slug: 'siteSettings',
    locale: 'en',
    data: { sites: english } as never,
    depth: 0,
    overrideAccess: true,
  });
  console.log(`  engleski nazivi u meniju i podnožju: ${String(moved)} na svojim vezama`);
}

/**
 * O nama: the drawing in the hero and the four of the history.
 *
 * Only where nothing was put yet. A history somebody has begun to write
 * keeps its entries, and gets a drawing only where the number of entries is
 * still the four they were drawn for.
 */
async function aboutUs(payload: Payload): Promise<void> {
  type Row = Record<string, unknown>;
  const { docs } = await payload.find({
    collection: 'pages',
    where: { and: [{ site: { equals: 'www' } }, { slug: { equals: 'o-nama' } }] },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (!docs[0]) return;

  for (const locale of LOCALES) {
    const page = (await payload.findByID({
      collection: 'pages',
      id: docs[0].id,
      locale,
      fallbackLocale: false,
      depth: 0,
      overrideAccess: true,
    })) as unknown as { blocks?: Row[] | null };
    const blocks = page.blocks ?? [];
    if (blocks.length === 0) continue;

    const ours: Row = ABOUT_HISTORY[locale];
    let changed = false;

    const hero = blocks.find((block) => block.blockType === 'heroBand');
    if (hero && !hero.asset && !hero.assetMedia) {
      hero.asset = 'SLIKA-O01';
      changed = true;
    }
    const history = blocks.find((block) => block.blockType === 'historyLine');
    if (!history) {
      blocks.splice(hero ? 1 : 0, 0, ours);
      changed = true;
    } else {
      const entries = (history.entries ?? []) as Row[];
      const drawings = (ours.entries as Row[]).map((entry) => entry.asset);
      if (entries.every((entry) => isUnread(String(entry.when)) && isUnread(String(entry.title)))) {
        if (entries.length !== drawings.length || entries.some((entry) => !entry.asset)) {
          history.entries = ours.entries;
          changed = true;
        }
      } else if (
        entries.length === drawings.length &&
        entries.every((entry) => !entry.asset && !entry.picture)
      ) {
        entries.forEach((entry, at) => (entry.asset = drawings[at]));
        changed = true;
      }
    }
    if (!changed) continue;
    await payload.update({
      collection: 'pages',
      id: docs[0].id,
      locale,
      data: { blocks } as never,
      overrideAccess: true,
    });
    console.log(`  O nama: slike u uvodu i istorijatu [${locale}]`);
  }
}

/** kPDV was a draft, because there was no way to say it is being made. */
async function kpdv(payload: Payload): Promise<void> {
  const { docs } = await payload.find({
    collection: 'programs',
    where: { and: [{ slug: { equals: 'kpdv' } }, { _status: { equals: 'draft' } }] },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  // A summary somebody marked as unread stays where it is.
  if (!docs[0] || !docs[0].summary || isUnread(docs[0].summary)) return;
  await payload.update({
    collection: 'programs',
    id: docs[0].id,
    data: { _status: 'published' },
    overrideAccess: true,
  });
  console.log('  kPDV: objavljen, sa oznakom „U pripremi”');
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
  const licenses = [{ name: 'Savez računovođa i revizora Srbije', number: LJILJANA.membership }];
  if (!docs[0]) {
    await payload.create({
      collection: 'authors',
      data: { name: LJILJANA.name, title: LJILJANA.title, licenses } as never,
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

/**
 * Two cards on Konsalting led to calculators under names they never had.
 * Every language keeps its own words; the address is the same in all.
 */
const MOVED: Record<string, string> = {
  '/kalkulatori/zarada': '/kalkulatori/neto-bruto',
  '/kalkulatori/prag-za-pdv': '/kalkulatori/pdv-prag',
};

async function calculatorLinks(payload: Payload): Promise<void> {
  type Item = { link?: { href?: string | null } | null };
  type Block = { blockType?: string; items?: Item[] };
  const pages = await payload.find({
    collection: 'pages',
    where: { site: { equals: 'www' } },
    limit: 500,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  });
  for (const page of pages.docs) {
    const blocks = structuredClone((page.blocks ?? []) as unknown as Block[]);
    let changed = 0;
    for (const block of blocks) {
      if (block.blockType !== 'valueCards') continue;
      for (const item of block.items ?? []) {
        const next = MOVED[item.link?.href ?? ''];
        if (!next || !item.link) continue;
        item.link.href = next;
        changed += 1;
      }
    }
    if (!changed) continue;
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: { blocks: blocks as never },
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    console.log(`  ispravljene veze ka kalkulatorima: ${String(changed)} na strani ${page.slug}`);
  }
}

/**
 * Two pages that announce something which is not there yet.
 *
 * The case studies page listed none, and the sample reports page has no
 * reports. Both go back to a draft, and with them every link in the menus,
 * the sitemap and the search. A page that got its content in the meantime
 * is left alone.
 */
async function emptyPages(payload: Payload): Promise<void> {
  const { docs: studies } = await payload.find({
    collection: 'caseStudies',
    where: { and: [{ site: { equals: 'intelligence' } }, { _status: { equals: 'published' } }] },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  // The seeded sample is published in the admin and hidden from everybody.
  const real = studies.filter((one) => !hasPlaceholder(one));
  const { docs } = await payload.find({
    collection: 'pages',
    where: {
      and: [
        { _status: { equals: 'published' } },
        {
          or: [
            { and: [{ site: { equals: 'intelligence' } }, { slug: { equals: 'studije' } }] },
            { and: [{ site: { equals: 'insights' } }, { slug: { equals: 'primeri-izvestaja' } }] },
          ],
        },
      ],
    },
    depth: 0,
    overrideAccess: true,
  });
  for (const page of docs) {
    if (page.slug === 'studije' ? real.length > 0 : !hasPlaceholder(page.blocks)) continue;
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: { _status: 'draft', holdUntilWritten: true } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    console.log(`  vraćena u nacrt, nema šta da pokaže: /${page.slug}`);
  }
}
