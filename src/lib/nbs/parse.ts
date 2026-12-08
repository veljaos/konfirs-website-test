/**
 * Reading the list out of what the service answers.
 *
 * The operations return a string of XML: a .NET DataSet written out, one
 * element per rate. The WSDL does not describe it — the result is declared
 * as a plain string — and the service refuses every call without a licence,
 * so the exact element names could not be confirmed against a real answer
 * before the licence arrived.
 *
 * So this reads by meaning rather than by exact name: a row is any element
 * that has a currency code and a middle rate among its children, and each
 * child is matched against the names the bank is known to use for that
 * column, compared with case, underscores and spaces removed. Anything it
 * cannot place is returned in `unknown`, so the first real run says in the
 * log exactly what came back and this file can be narrowed to it.
 *
 * A row without a currency or without a middle rate is dropped rather than
 * stored as a zero: a wrong rate is worse than a missing one.
 */

export interface NbsRate {
  /** ISO code, e.g. EUR. */
  currency: string;
  /** How many units of the currency the rates are quoted for. Usually 1. */
  unit: number;
  buying: string | null;
  middle: string;
  selling: string | null;
}

export interface NbsList {
  /** The list's own number within the year, when the answer carries one. */
  number: number | null;
  /** The day the list applies to, as an ISO date. */
  date: string;
  rates: NbsRate[];
  /** Child element names that did not match any column, for the log. */
  unknown: string[];
}

const ALIASES: Record<keyof NbsRate | 'date' | 'number', string[]> = {
  currency: ['currencycode', 'currencycodealpha', 'alphabeticcode', 'currency', 'sifravalute'],
  unit: ['unit', 'nominal', 'quantity', 'number'],
  buying: ['buyingrate', 'buyrate', 'kupovni', 'kupovnikurs'],
  middle: ['middlerate', 'midrate', 'srednji', 'srednjikurs', 'exchangemiddlerate'],
  selling: ['sellingrate', 'sellrate', 'prodajni', 'prodajnikurs'],
  date: ['date', 'exchangedate', 'applydate', 'datum'],
  number: ['exchangeratelistnumber', 'listnumber', 'number', 'brojkursnelist'],
};

/** Lower case, with everything that is not a letter or a digit removed. */
function key(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** The local name of an element, without its namespace prefix. */
function localName(name: string): string {
  const colon = name.indexOf(':');
  return colon === -1 ? name : name.slice(colon + 1);
}

/** Every element at the top of `xml`, as a name and its inner text. */
function children(xml: string): { name: string; value: string }[] {
  const out: { name: string; value: string }[] = [];
  const pattern = /<([\w:.-]+)(\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/\1>)/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(xml)) !== null) {
    out.push({ name: localName(match[1] ?? ''), value: (match[3] ?? '').trim() });
  }
  return out;
}

/**
 * Every element that holds other elements, at every depth, as its inner XML.
 * One of these levels is the row; which one is decided by what the level
 * carries, not by its name or its place in the tree, because the answer is a
 * DataSet and how deeply it wraps its rows is not ours to assume.
 */
function rowElements(xml: string): string[] {
  const out: string[] = [];
  const pattern = /<([\w:.-]+)(?:\s[^>]*?)?>([\s\S]*?)<\/\1>/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(xml)) !== null) {
    const body = match[2] ?? '';
    // A row holds elements; a column holds text.
    if (!/<[\w:.-]+/.test(body)) continue;
    out.push(body);
    out.push(...rowElements(body));
  }
  return out;
}

function pick(fields: Map<string, string>, names: string[]): string | null {
  for (const name of names) {
    const value = fields.get(name);
    if (value) return value;
  }
  return null;
}

/**
 * The currency's ISO code. Some shapes carry both the numeric code and the
 * three-letter one under names this cannot tell apart, so a three-letter
 * value wins over anything else whatever the element is called.
 */
function pickCurrency(fields: Map<string, string>): string | null {
  for (const name of ALIASES.currency) {
    const value = fields.get(name);
    if (value && /^[A-Za-z]{3}$/.test(value.trim())) return value.trim();
  }
  for (const [, value] of fields) {
    if (/^[A-Za-z]{3}$/.test(value.trim())) return value.trim();
  }
  return null;
}

/** A decimal as the bank writes it, with a comma or a dot. */
function decimal(value: string | null): string | null {
  if (!value) return null;
  const cleaned = value.replace(/\s/g, '').replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(cleaned) ? cleaned : null;
}

/** `2026-12-08`, `08.12.2026.` and `2026-12-08T00:00:00` all read the same. */
export function readDate(value: string | null): string | null {
  if (!value) return null;
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const local = /^(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(value);
  if (local) {
    const [, day, month, year] = local;
    return `${year}-${(month ?? '').padStart(2, '0')}-${(day ?? '').padStart(2, '0')}`;
  }
  return null;
}

export function parseRateList(xml: string, fallbackDate: string): NbsList {
  const rates: NbsRate[] = [];
  const unknown = new Set<string>();
  let date: string | null = null;
  let number: number | null = null;

  for (const row of rowElements(xml)) {
    const fields = new Map<string, string>();
    for (const child of children(row)) {
      if (/<[\w:.-]+/.test(child.value)) continue; // a nested row, not a column
      fields.set(key(child.name), child.value);
    }
    if (fields.size === 0) continue;

    const currency = pickCurrency(fields);
    const middle = decimal(pick(fields, ALIASES.middle));

    const rowDate = readDate(pick(fields, ALIASES.date));
    if (rowDate && !date) date = rowDate;
    const rowNumber = pick(fields, ALIASES.number);
    if (rowNumber && number === null && /^\d+$/.test(rowNumber)) number = Number(rowNumber);

    if (!currency || !middle) continue;

    const unit = Number(pick(fields, ALIASES.unit) ?? '1');
    rates.push({
      currency: currency.toUpperCase(),
      unit: Number.isFinite(unit) && unit > 0 ? unit : 1,
      buying: decimal(pick(fields, ALIASES.buying)),
      middle,
      selling: decimal(pick(fields, ALIASES.selling)),
    });

    const known = new Set(Object.values(ALIASES).flat());
    for (const name of fields.keys()) if (!known.has(name)) unknown.add(name);
  }

  // One currency can only appear once in a list; the last row wins.
  const byCurrency = new Map(rates.map((rate) => [rate.currency, rate]));

  return {
    number,
    date: date ?? fallbackDate,
    rates: [...byCurrency.values()],
    unknown: [...unknown],
  };
}
