import type { Payload } from 'payload';
import { formatDate } from '@/lib/i18n/format';
import { readCell, writeCell } from '@/lib/prices/cells';
import { unusual } from '@/lib/prices/model';
import { priceSheet, type SheetRow as PriceRow } from '@/lib/prices/sheet';
import type { Outcome } from './apply';
import type { SheetRow } from './rows';
import { tidy, type Wish } from './workbook';

/**
 * The catalogue's prices in the spreadsheet, on the tab "Cene".
 *
 * They are the same rows the screen "Cene" shows and are written the same
 * way, "12.000", "od 25.000", "na upit", "10 %", so a price reads the same
 * in both places and there is one thing to learn. One row of the catalogue
 * is two rows here: the regular price and the one for clients.
 */
export const PRICES = 'prices';
const SIDES = [
  { path: 'regular', label: 'Redovna cena, bez PDV-a' },
  { path: 'client', label: 'Za klijente Konfirsa, bez PDV-a' },
] as const;

const PERIOD: Record<string, string> = { month: 'mesečno', year: 'godišnje' };
const BASIS: Record<string, string> = { group: 'cela grupa', onsite: 'u firmi kupca' };

/** "Poreski postupak, od 3 mesta, važi od 01.02.2027." */
function nameOf(row: PriceRow, item: string, plan: string | undefined): string {
  return [
    item,
    PERIOD[row.period],
    BASIS[row.basis],
    row.basis === 'each' && row.from > 1 ? `od ${String(row.from)}` : '',
    row.upTo ? `do ${String(row.upTo)} osoba` : '',
    plan ? `uz ${plan}` : '',
    row.trial ? 'probna' : '',
    row.validFrom ? `važi od ${formatDate(row.validFrom, 'sr')}` : '',
    row.validUntil ? `važi do ${formatDate(row.validUntil, 'sr')}` : '',
  ]
    .filter(Boolean)
    .join(', ');
}

const cellOf = (row: PriceRow, side: string): string =>
  side === 'regular'
    ? writeCell({ kind: row.kind as never, amount: row.amount })
    : writeCell({
        kind: row.clientKind as never,
        amount: row.clientAmount,
        percent: row.clientPercent,
        free: row.clientFree,
      });

export async function priceRows(payload: Payload): Promise<SheetRow[]> {
  const sheet = await priceSheet(payload);
  const items = new Map(sheet.items.map((one) => [one.key, one]));
  return sheet.items.flatMap((item) =>
    sheet.rows
      .filter((row) => `${row.item.relationTo}:${String(row.item.value)}` === item.key)
      .flatMap((row) =>
        SIDES.map(({ path, label }): SheetRow => ({
          site: 'www',
          collection: PRICES,
          id: row.id,
          title: `${item.group}: ${nameOf(row, item.name, items.get(item.key)?.plans.find((one) => one.id === row.plan)?.name)}`,
          path,
          label,
          locale: null,
          status: 'published',
          leaf: {
            path,
            label,
            kind: 'text',
            localized: false,
            text: cellOf(row, path),
            locked: null,
            placeholder: false,
            price: true,
          },
        })),
      ),
  );
}

/** What typing `text` into this side writes, or null where it says nothing. */
export function priceData(side: string, text: string): Record<string, unknown> | null {
  const cell = readCell(text, side === 'client');
  if (!cell) return null;
  return side === 'regular'
    ? { kind: cell.kind, amount: cell.amount }
    : {
        clientKind: cell.kind,
        clientAmount: cell.amount,
        clientPercent: cell.percent,
        clientFree: cell.free,
      };
}

export async function importPrices(
  payload: Payload,
  wishes: Wish[],
  options: { dryRun: boolean; here: boolean },
): Promise<Outcome[]> {
  if (!wishes.length) return [];
  const rows = await priceRows(payload);
  const out: Outcome[] = [];
  for (const wish of wishes) {
    const refused = (note: string, found: string | null = null): Outcome => ({
      wish,
      state: 'refused',
      notes: [note],
      found,
    });
    // Another database has other numbers for the same price, so there the
    // name decides, and only where one row carries it.
    const same = rows.filter(
      (row) =>
        row.path === wish.path && (options.here ? row.id === wish.id : row.title === wish.title),
    );
    const row = same.length === 1 ? same[0] : undefined;
    if (!row) {
      out.push(refused('ove cene više nema u katalogu'));
      continue;
    }
    const now = row.leaf.text;
    const data = priceData(wish.path, wish.next);
    if (!data) {
      out.push(refused(`„${wish.next}” nije cena koju razumemo`, now));
      continue;
    }
    const cell = readCell(wish.next, wish.path === 'client')!;
    if (writeCell(cell) === now) {
      out.push({ wish, state: 'same', notes: [], found: now });
      continue;
    }
    if (tidy(now) !== tidy(wish.current)) {
      out.push(refused('cena je promenjena posle izvoza', now));
      continue;
    }
    const how = { depth: 0, overrideAccess: true } as const;
    const doc = await payload.findByID({ collection: 'prices', id: row.id!, ...how });
    // A slip is a question on the screen; a file cannot be asked anything.
    const ask = unusual({ ...doc, ...data } as never);
    if (ask) {
      out.push(refused(`${ask} Ako tako treba, upišite je na ekranu „Cene”.`, now));
      continue;
    }
    if (!options.dryRun) {
      await payload.update({ collection: 'prices', id: row.id!, data: data as never, ...how });
    }
    out.push({ wish, state: 'ready', notes: [], found: now });
  }
  return out;
}
