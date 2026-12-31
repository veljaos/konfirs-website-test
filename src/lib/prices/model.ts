import type { Day } from '@/lib/time/day';

/**
 * What one price is, and which one applies.
 *
 * Every price on the platform is a row of the same shape in the same
 * collection, `prices`, whatever it is the price of. This file is the whole
 * of the arithmetic: no database and no React, so the page, the checkout,
 * the browser and the order all get the same answer.
 *
 * Amounts are dinars without VAT. VAT is added at the very end, once.
 */
export const PRICE_KINDS = ['amount', 'from', 'included', 'onRequest', 'none'] as const;
export type PriceKind = (typeof PRICE_KINDS)[number];

/** What a client of Konfirs pays, beside what everybody pays. */
export const CLIENT_KINDS = ['same', ...PRICE_KINDS, 'percent', 'free'] as const;
export type ClientKind = (typeof CLIENT_KINDS)[number];

export const PERIODS = ['once', 'month', 'year'] as const;
export type Period = (typeof PERIODS)[number];

/** For one, for a whole group at once, or held at the buyer's office. */
export const BASES = ['each', 'group', 'onsite'] as const;
export type Basis = (typeof BASES)[number];

export interface PriceRow {
  id: number | string;
  basis: Basis;
  /** From how many. 1 is the ordinary price. */
  from: number;
  /** Up to how many people, for a group. */
  upTo: number | null;
  /** The package this price is for, where a limit or a module differs by package. */
  plan: number | string | null;
  kind: PriceKind;
  amount: number | null;
  period: Period;
  clientKind: ClientKind;
  clientAmount: number | null;
  clientPercent: number | null;
  /** How many people a client gets for nothing. */
  clientFree: number | null;
  validFrom: Day | null;
  /** The last day of an earlier, lower price. */
  validUntil: Day | null;
  trial: boolean;
}

/** One price as somebody sees it: a number, or the word that stands for one. */
export interface Figure {
  kind: PriceKind;
  amount: number | null;
}

const ON_REQUEST: Figure = { kind: 'onRequest', amount: null };

/** An amount nobody typed is not zero. It is a price that is not known. */
function figure(kind: PriceKind, amount: number | null): Figure {
  if (kind !== 'amount' && kind !== 'from') return { kind, amount: null };
  return amount !== null && amount > 0 ? { kind, amount } : ON_REQUEST;
}

export const regular = (row: PriceRow): Figure => figure(row.kind, row.amount);

/** What a client pays by this row. Null where it is what everybody pays. */
export function forClient(row: PriceRow): Figure | null {
  switch (row.clientKind) {
    case 'same':
      return null;
    // Free up to a number of people is said beside the price. Past that
    // number a client pays what everybody pays.
    case 'free':
      return null;
    case 'percent': {
      const base = regular(row);
      if (base.amount === null || row.clientPercent === null) return null;
      return {
        kind: base.kind,
        amount: Math.round((base.amount * (100 - row.clientPercent)) / 100),
      };
    }
    default:
      return figure(row.clientKind, row.clientAmount);
  }
}

export interface Asking {
  /** The day the price is asked for, in Serbia. */
  day: Day;
  /** The site is open to search engines: trial prices are as good as none. */
  open: boolean;
  client?: boolean;
  plan?: number | string | null;
}

/** The rows that count on a day: begun, not over, and not a trial once the site is open. */
export function inForce(rows: readonly PriceRow[], asking: Asking): PriceRow[] {
  return rows.filter(
    (row) =>
      (!row.validFrom || row.validFrom <= asking.day) &&
      (!row.validUntil || row.validUntil >= asking.day) &&
      !(row.trial && asking.open) &&
      (row.plan === null || String(row.plan) === String(asking.plan ?? '')),
  );
}

/**
 * Of several rows for the same thing, the one that counts: an earlier price
 * that still runs before the ordinary one, a price for this package before
 * the price for all, and then the newest.
 */
function newest(rows: readonly PriceRow[]): PriceRow | null {
  const weight = (row: PriceRow) =>
    `${row.validUntil ? 1 : 0}${row.plan === null ? 0 : 1}${row.validFrom ?? '0000-00-00'}`;
  return (
    [...rows].sort((a, b) => {
      const by = weight(b).localeCompare(weight(a));
      return by || Number(b.id) - Number(a.id);
    })[0] ?? null
  );
}

/** The steps of a price per piece, lowest number first: 1, from 3, from 6. */
export function steps(rows: readonly PriceRow[], asking: Asking): PriceRow[] {
  const each = inForce(rows, asking).filter((row) => row.basis === 'each');
  const numbers = [...new Set(each.map((row) => row.from))].sort((a, b) => a - b);
  return numbers.flatMap((from) => newest(each.filter((row) => row.from === from)) ?? []);
}

/** The price of the whole: a group, or a training at the buyer's office. */
export function whole(
  rows: readonly PriceRow[],
  basis: 'group' | 'onsite',
  asking: Asking,
): PriceRow | null {
  return newest(inForce(rows, asking).filter((row) => row.basis === basis));
}

const pays = (row: PriceRow, client: boolean | undefined): Figure =>
  (client ? forClient(row) : null) ?? regular(row);

/** What one of it costs, for a page that prints a price. */
export function ordinary(rows: readonly PriceRow[], asking: Asking): PriceRow | null {
  return steps(rows, asking)[0] ?? null;
}

export interface Quote {
  /** Null where it cannot be bought: on request, included, or not offered. */
  total: number | null;
  /** The price of one, for a price per piece. */
  unit: number | null;
  kind: PriceKind;
  period: Period;
  basis: Basis;
  /** The row the price came from, for the record on the order. */
  row: number | string | null;
  trial: boolean;
  /** What changes at the next number, so a buyer sees it before paying. */
  next: { from: number; unit: number } | null;
}

const NOTHING: Quote = {
  total: null,
  unit: null,
  kind: 'onRequest',
  period: 'once',
  basis: 'each',
  row: null,
  trial: false,
  next: null,
};

/**
 * What a number of them costs, now, for this buyer.
 *
 * The step for the number decides. An earlier price that is lower than the
 * step stays lower, and a group price is taken when it covers everybody and
 * comes to less: nobody should pay more for asking properly.
 */
export function quote(rows: readonly PriceRow[], quantity: number, asking: Asking): Quote {
  const count = Math.max(1, Math.floor(quantity));
  const list = steps(rows, asking);
  const reached = list.filter((row) => row.from <= count);
  const step = reached.at(-1);
  const group = whole(rows, 'group', asking);
  const groupPays = group && (group.upTo ?? 0) >= count ? pays(group, asking.client) : null;

  let best: Quote = NOTHING;
  if (step) {
    const at = pays(step, asking.client);
    let row = step;
    let unit = at.kind === 'amount' ? at.amount : null;
    if (unit !== null) {
      for (const one of reached) {
        const other = pays(one, asking.client);
        if (other.kind === 'amount' && other.amount !== null && other.amount < unit) {
          unit = other.amount;
          row = one;
        }
      }
    }
    const after = list.find((one) => one.from > count);
    const nextUnit = after ? pays(after, asking.client) : null;
    best = {
      total: unit === null ? null : unit * count,
      unit,
      kind: at.kind,
      period: row.period,
      basis: 'each',
      row: row.id,
      trial: row.trial,
      next:
        after && nextUnit?.kind === 'amount' && nextUnit.amount !== null && unit !== null
          ? { from: after.from, unit: nextUnit.amount }
          : null,
    };
  }
  if (group && groupPays?.kind === 'amount' && groupPays.amount !== null) {
    if (best.total === null || groupPays.amount < best.total) {
      return {
        total: groupPays.amount,
        unit: null,
        kind: 'amount',
        period: group.period,
        basis: 'group',
        row: group.id,
        trial: group.trial,
        next: null,
      };
    }
  }
  return best;
}

/** How many people a client gets for nothing by the price in force. */
export function freeForClient(rows: readonly PriceRow[], asking: Asking): number {
  const row = ordinary(rows, asking);
  return row?.clientKind === 'free' ? Math.max(0, row.clientFree ?? 0) : 0;
}

/**
 * What is saved by taking several together. Never typed: where one of the
 * parts has no price, there is nothing to compare with and nothing is said.
 */
export function saving(together: number | null, parts: readonly (number | null)[]): number | null {
  if (together === null || parts.length < 2) return null;
  let apart = 0;
  for (const part of parts) {
    if (part === null) return null;
    apart += part;
  }
  return apart > together ? apart - together : null;
}

/** The amount with VAT. The one place it is added to a price. */
export const VAT_RATE = 0.2;
export const vatOn = (net: number, registered: boolean): number =>
  registered ? Math.round(net * VAT_RATE) : 0;

/**
 * A price that is probably a mistake, in words. The screen asks "da li ste
 * sigurni", and the server refuses it until somebody says yes.
 */
export function unusual(
  row: Pick<PriceRow, 'kind' | 'amount' | 'clientKind' | 'clientAmount' | 'clientPercent'>,
): string | null {
  if ((row.amount ?? 0) < 0 || (row.clientAmount ?? 0) < 0) return 'Cena je manja od nule.';
  if (
    row.clientKind === 'percent' &&
    ((row.clientPercent ?? 0) < 0 || (row.clientPercent ?? 0) > 100)
  ) {
    return 'Popust za klijente nije između 0 i 100 %.';
  }
  const both =
    (row.kind === 'amount' || row.kind === 'from') &&
    (row.clientKind === 'amount' || row.clientKind === 'from');
  if (both && row.amount !== null && row.clientAmount !== null && row.clientAmount > row.amount) {
    return 'Cena za klijente je veća od redovne.';
  }
  return null;
}
