import type { ClientKind, PriceKind } from './model';

/**
 * A price the way it is typed into one cell.
 *
 * "12.000", "od 25.000", "uključeno", "na upit", "/", and for a client also
 * "10 %", "besplatno do 1" and "ista". One cell and no list to open is what
 * makes the screen "Cene" as quick as a spreadsheet, and it is why a column
 * can be pasted from one.
 */
export interface Cell {
  kind: ClientKind;
  amount: number | null;
  percent: number | null;
  free: number | null;
}

const EMPTY: Cell = { kind: 'amount', amount: null, percent: null, free: null };

/** "12.000", "12 000", "12000" and "12.000,50"; and "-5", so a slip can be asked about. */
export function readAmount(text: string): number | null {
  const plain = text.replace(/\s|rsd|din\.?/giu, '');
  if (!/^-?\d{1,3}(\.\d{3})+(,\d{1,2})?$|^-?\d+(,\d{1,2})?$/.test(plain)) return null;
  return Number(plain.replace(/\./g, '').replace(',', '.'));
}

export const writeAmount = (amount: number): string =>
  new Intl.NumberFormat('sr-Latn-RS', { maximumFractionDigits: 2, useGrouping: true }).format(
    amount,
  );

const plain = (text: string) =>
  text
    .trim()
    .toLocaleLowerCase('sr-Latn')
    .replace(/[čć]/g, 'c')
    .replace(/š/g, 's')
    .replace(/ž/g, 'z')
    .replace(/đ/g, 'dj');

/** What was typed, or null where it says nothing this screen understands. */
export function readCell(text: string, forClients = false): Cell | null {
  const said = plain(text);
  if (said === '') return forClients ? { ...EMPTY, kind: 'same' } : EMPTY;
  if (said === 'na upit') return { ...EMPTY, kind: 'onRequest' };
  if (said === 'ukljuceno') return { ...EMPTY, kind: 'included' };
  if (['/', '-', 'ne postoji', 'nije dostupno'].includes(said)) return { ...EMPTY, kind: 'none' };
  if (forClients) {
    if (['ista', '=', 'isto'].includes(said)) return { ...EMPTY, kind: 'same' };
    const percent = /^-?(\d{1,3}(?:,\d+)?)\s*%$/.exec(said);
    if (percent) {
      return { ...EMPTY, kind: 'percent', percent: Number(percent[1]!.replace(',', '.')) };
    }
    const free = /^besplatno(?:\s+do)?(?:\s+(\d+))?$/.exec(said);
    if (free) return { ...EMPTY, kind: 'free', free: Number(free[1] ?? 1) };
  }
  const from = /^od\s+(.+)$/.exec(said);
  const amount = readAmount(from ? from[1]! : said);
  return amount === null ? null : { ...EMPTY, kind: from ? 'from' : 'amount', amount };
}

export function writeCell(cell: {
  kind: ClientKind | PriceKind;
  amount?: number | null;
  percent?: number | null;
  free?: number | null;
}): string {
  switch (cell.kind) {
    case 'amount':
      return typeof cell.amount === 'number' ? writeAmount(cell.amount) : '';
    case 'from':
      return typeof cell.amount === 'number' ? `od ${writeAmount(cell.amount)}` : '';
    case 'included':
      return 'uključeno';
    case 'onRequest':
      return 'na upit';
    case 'none':
      return '/';
    case 'same':
      return '';
    case 'percent':
      return `${String(cell.percent ?? 0).replace('.', ',')} %`;
    case 'free':
      return `besplatno do ${String(cell.free ?? 1)}`;
  }
}

/** "01.02.2027." or "1.2.2027" as a day, and null for what is not one. */
export function readDay(text: string): string | null {
  const found = /^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})\.?$/.exec(text.trim());
  if (!found) return null;
  const day = `${found[3]!}-${found[2]!.padStart(2, '0')}-${found[1]!.padStart(2, '0')}`;
  const real = new Date(`${day}T00:00:00.000Z`);
  return !Number.isNaN(real.getTime()) && real.toISOString().startsWith(day) ? day : null;
}
