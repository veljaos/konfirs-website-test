import ExcelJS from 'exceljs';
import { SITE_KEYS, type SiteKey } from '@/lib/site';
import type { Locale } from '@/lib/i18n/locales';
import type { SheetRow } from './rows';

/** The names on the tabs, as people say them. */
export const TABS: Record<SiteKey, string> = {
  www: 'konfirs.com',
  liro: 'Liro',
  intelligence: 'Intelligence',
  insights: 'Insights',
  akademija: 'Akademija',
};
export const PRICES_TAB = 'Cene';

const COLUMNS = [
  { key: 'site', header: 'Sajt', width: 13 },
  { key: 'collection', header: 'Zbirka', width: 16 },
  { key: 'id', header: 'ID', width: 7 },
  { key: 'title', header: 'Naslov i adresa', width: 34 },
  { key: 'label', header: 'Šta je to', width: 34 },
  { key: 'path', header: 'Polje', width: 30 },
  { key: 'locale', header: 'Jezik', width: 7 },
  { key: 'status', header: 'Status', width: 14 },
  { key: 'placeholder', header: 'Placeholder', width: 11 },
  { key: 'current', header: 'Trenutni tekst', width: 70 },
  { key: 'next', header: 'Novi tekst', width: 70 },
  { key: 'note', header: 'Napomena', width: 32 },
] as const;

const STATUS: Record<SheetRow['status'], string> = {
  published: 'objavljeno',
  draft: 'nacrt',
  'published+draft': 'objavljeno, a preko toga stoji nacrt',
};

/** What fits in one cell of the format. */
const CELL = 32767;
const TOO_LONG = 'duže nego što staje u jednu ćeliju';
const EVERY = 'svi';

/** On the price tab, and an amount and nothing else: it lives only there. */
const onlyPrice = (row: SheetRow) =>
  row.collection === 'prices' || row.leaf.kind === 'number' || /(^|\.)price$/.test(row.path);

export function tabsOf(rows: SheetRow[]): Map<string, SheetRow[]> {
  const tabs = new Map<string, SheetRow[]>();
  for (const site of SITE_KEYS) {
    tabs.set(
      TABS[site],
      rows.filter((row) => row.site === site && !(row.leaf.price && onlyPrice(row))),
    );
  }
  tabs.set(
    PRICES_TAB,
    rows.filter((row) => row.leaf.price),
  );
  return tabs;
}

const GUIDE = [
  'Kako se koristi ova tabela',
  '',
  'Novi tekst upišite u žutu kolonu „Novi tekst”. Red u kome je ona prazna ostaje kakav jeste.',
  'Kolonu „Trenutni tekst” ne menjajte: po njoj se vidi da li je neko u međuvremenu menjao isto polje.',
  'Redove smete da brišete, filtrirate i ređate. Kolone ostavite kako jesu.',
  '',
  'Duži tekstovi su pasusi sa praznim redom između njih. U ćeliji je novi red Alt+Enter.',
  'Naslov u tekstu počinje sa „## ”, a stavka liste sa „- ” ili „1. ”. Veza i podebljana reč ostaju ako iste reči ostanu u pasusu.',
  'Siv red se ne menja ovde: razlog je u poslednjoj koloni.',
  '',
  'Kada promenite srpski tekst, engleski ne morate Vi da menjate: u napomeni kod njega piše „Engleski je zastareo” i prevodi se posebno.',
  '',
  'List „Cene” ima sve cene i iznose sa svih sajtova. Duži tekst u kome se pominje iznos stoji i tu i na listu svog sajta; upišite novi na jednom mestu.',
  'Broj pišite kao i inače: 5.900 ili 0,701.',
  'Prazno polje unutar sekcije nije u tabeli. Tekst koji želite sasvim da obrišete obrišite u adminu.',
  '',
  'Provera bez upisa:  pnpm content:import ime-fajla.xlsx --dry-run',
  'Upis:  pnpm content:import ime-fajla.xlsx',
  'Svaka izmena se posle vraća u adminu, na kartici „Verzije” tog dokumenta.',
];

/** Beside the guide, where nobody types: which database the numbers belong to. */
const MARK = 'Oznaka baze: ';

export async function writeWorkbook(
  rows: SheetRow[],
  file: string,
  database: string | null = null,
): Promise<Map<string, number>> {
  const book = new ExcelJS.Workbook();
  const guide = book.addWorksheet('Uputstvo');
  guide.getColumn(1).width = 130;
  for (const line of GUIDE) guide.addRow([line]).getCell(1).alignment = { wrapText: true };
  guide.getRow(1).font = { bold: true, size: 14 };
  if (database)
    guide.addRow([`${MARK}${database}`]).font = { color: { argb: 'FF999999' }, size: 8 };

  const counts = new Map<string, number>();
  for (const [tab, list] of tabsOf(rows)) {
    const sheet = book.addWorksheet(tab, { views: [{ state: 'frozen', ySplit: 1, xSplit: 4 }] });
    sheet.columns = COLUMNS.map(({ key, header, width }) => ({ key, header, width }));
    sheet.getRow(1).font = { bold: true };
    sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: COLUMNS.length } };

    for (const row of list) {
      const long = row.leaf.text.length > CELL;
      const locked = row.leaf.locked ?? (long ? TOO_LONG : null);
      const added = sheet.addRow({
        site: TABS[row.site],
        collection: row.collection,
        id: row.id ?? '',
        title: row.title,
        label: row.label,
        path: row.path,
        locale: row.locale ?? EVERY,
        status: STATUS[row.status],
        placeholder: row.leaf.placeholder ? 'da' : 'ne',
        current: long ? row.leaf.text.slice(0, CELL) : row.leaf.text,
        next: '',
        note: [locked ? `Samo za čitanje: ${locked}` : '', row.note ?? '']
          .filter(Boolean)
          .join('. '),
      });
      added.alignment = { vertical: 'top', wrapText: true };
      for (const cell of ['current', 'next']) added.getCell(cell).numFmt = '@';
      added.getCell('next').fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: locked ? 'FFE5E5E5' : 'FFFFF8DB' },
      };
      if (locked) added.font = { color: { argb: 'FF777777' } };
    }
    counts.set(tab, list.length);
  }
  await book.xlsx.writeFile(file);
  return counts;
}

/** A line of the file somebody filled in, as it was read. */
export interface Wish {
  tab: string;
  line: number;
  /** Null when the table names a site we do not have. */
  site: SiteKey | null;
  /** The name and the address, the way the export writes them. */
  title: string;
  collection: string;
  id: number | null;
  path: string;
  locale: Locale | null;
  current: string;
  next: string;
}

function said(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return String(value).replace('.', ',');
  if (typeof value !== 'object') return String(value);
  if (value instanceof Date) return value.toISOString();
  if ('richText' in value) return value.richText.map((part) => part.text).join('');
  if ('text' in value) return said(value.text as ExcelJS.CellValue);
  if ('result' in value) return said(value.result as ExcelJS.CellValue);
  if ('error' in value) return String(value.error);
  return '';
}

export const tidy = (value: string): string =>
  value
    .replace(/_x000D_/g, '')
    .replace(/\r\n?/g, '\n')
    .trim();

export async function readWorkbook(file: string): Promise<Wish[]> {
  const book = new ExcelJS.Workbook();
  await book.xlsx.readFile(file);
  const wishes: Wish[] = [];

  for (const tab of [...Object.values(TABS), PRICES_TAB]) {
    const sheet = book.getWorksheet(tab);
    if (!sheet) continue;
    const places = new Map<string, number>();
    sheet.getRow(1).eachCell((cell, column) => places.set(tidy(said(cell.value)), column));
    const at = (key: (typeof COLUMNS)[number]['key']): number => {
      const { header } = COLUMNS.find((one) => one.key === key)!;
      const column = places.get(header);
      if (!column) throw new Error(`Na listu „${tab}” nema kolone „${header}”.`);
      return column;
    };
    const columns = {
      site: at('site'),
      title: at('title'),
      collection: at('collection'),
      id: at('id'),
      path: at('path'),
      locale: at('locale'),
      current: at('current'),
      next: at('next'),
    };
    sheet.eachRow((row, line) => {
      if (line === 1) return;
      const cell = (key: keyof typeof columns) => tidy(said(row.getCell(columns[key]).value));
      const next = cell('next');
      if (!next) return;
      const locale = cell('locale');
      wishes.push({
        tab,
        line,
        site: SITE_KEYS.find((one) => TABS[one] === cell('site')) ?? null,
        title: cell('title'),
        collection: cell('collection'),
        id: cell('id') ? Number(cell('id')) : null,
        path: cell('path'),
        locale: locale === EVERY ? null : (locale as Locale),
        current: cell('current'),
        next,
      });
    });
  }
  return wishes;
}

/** The database a table was made from. A table from before round thirteen does not say. */
export async function readMark(file: string): Promise<string | null> {
  const book = new ExcelJS.Workbook();
  await book.xlsx.readFile(file);
  let found: string | null = null;
  book.getWorksheet('Uputstvo')?.eachRow((row) => {
    const text = said(row.getCell(1).value);
    if (text.startsWith(MARK)) found = tidy(text.slice(MARK.length));
  });
  return found;
}
