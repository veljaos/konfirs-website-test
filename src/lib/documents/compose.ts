import { HEADER, HEADER_FIELDS, headerFrom } from './header';

/**
 * What a template says, once the answers are in it.
 *
 * Read by the engine's envelope on the server and by the preview beside the
 * form in the browser, so what the visitor sees while typing and what the
 * PDF says are one function and cannot drift apart. Nothing here may import
 * anything the browser should not carry.
 */

export const FIELD_KINDS = ['text', 'textarea', 'date', 'number', 'amount', 'select'] as const;
export type FieldKind = (typeof FIELD_KINDS)[number];

export const BLOCK_KINDS = [
  'preamble',
  'title',
  'number',
  'article',
  'subsection',
  'text',
  'point',
  'numbered-sub',
  'dash',
  'plain',
  'table',
  'signature',
  'signature-row',
  'page',
] as const;
export type BlockKind = (typeof BLOCK_KINDS)[number];

export const CHECK_KINDS = ['before', 'after', 'less', 'more'] as const;
export type CheckKind = (typeof CHECK_KINDS)[number];

export interface DocumentOption {
  /** What goes into the document and what a condition is read against. */
  value: string;
  /** What the visitor reads, in the script the page is in. */
  label: string;
}

export interface DocumentField {
  name: string;
  label: string;
  kind: FieldKind;
  required: boolean;
  hint?: string;
  /** Questions with the same heading are asked together. */
  group?: string;
  options?: DocumentOption[];
  /** Asked only when this holds. See `holds`. */
  when?: string;
}

export interface DocumentBlock {
  kind: BlockKind;
  /** The text, which may carry `{{field}}` placeholders. */
  text: string;
  /** For a signature block: who signs. */
  role?: string;
  /** Printed only when this holds. See `holds`. */
  when?: string;
}

/** A likely mistake. It warns beside the field and never stops anybody. */
export interface DocumentCheck {
  field: string;
  kind: CheckKind;
  /** Another field, a number, or a date field moved: `prvi_dan-15`, `pocetak+24m`. */
  against: string;
  when?: string;
  message: string;
}

export type Answers = Record<string, string>;

/**
 * Whether a condition holds for these answers.
 *
 * `rok` is answered, `!rok` is not, `vrsta=Određeno vreme` and
 * `vrsta!=Određeno vreme` compare. `&` joins what must all hold and `|` what
 * may; an empty condition always holds.
 */
export function holds(condition: string | undefined, answers: Answers): boolean {
  const written = condition?.trim();
  if (!written) return true;
  const value = (name: string) => (answers[name.trim()] ?? '').trim();
  return written.split('|').some((either) =>
    either.split('&').every((part) => {
      const [, name = '', not, wanted] = /^([^!=]*)(!?)=(.*)$/s.exec(part) ?? [];
      if (wanted !== undefined) return (value(name) === wanted.trim()) !== (not === '!');
      const bare = part.trim();
      return bare.startsWith('!') ? !value(bare.slice(1)) : Boolean(value(bare));
    }),
  );
}

/** The questions these answers leave to be asked. */
export function asked(fields: DocumentField[], answers: Answers): DocumentField[] {
  return fields.filter((field) => holds(field.when, answers));
}

/** "120.000,50", "120000,5" and "120000" are the same amount. Null is not one. */
export function amountOf(typed: string): number | null {
  const text = typed.replace(/\s/g, '');
  if (!/^\d{1,3}(\.\d{3})+(,\d{1,2})?$|^\d+([.,]\d{1,2})?$/.test(text)) return null;
  const grouped = /^\d{1,3}(\.\d{3})+/.test(text);
  return Number((grouped ? text.replace(/\./g, '') : text).replace(',', '.'));
}

/**
 * What a typed value looks like inside a sentence.
 *
 * A date is the one that cannot be left alone: the visitor's field hands
 * back `2026-12-31`, which no Serbian document prints. The engine can write
 * a date itself, but only where a whole value stands on its own, in a meta
 * row or a cell, and not in the middle of a sentence. So a date that goes
 * into a sentence is written here, in the short numeric form that is
 * grammatical whatever the sentence around it does.
 */
export function printable(value: string, kind: FieldKind): string {
  if (kind === 'amount') {
    const amount = amountOf(value);
    if (amount === null) return value;
    const [whole = '', cents = ''] = amount.toFixed(2).split('.');
    return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${cents}`;
  }
  if (kind !== 'date' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const [year, month, day] = value.split('-');
  return `${String(day)}.${String(month)}.${String(year)}.`;
}

/**
 * `{{name}}` becomes what the visitor typed; an unknown name becomes nothing.
 *
 * `[[, PIB: {{pib}}]]` is a piece that is printed only when everything named
 * in it was answered, so a number nobody has leaves no comma behind.
 */
export function fill(text: string, values: Answers, blank = ''): string {
  const kept = text.replace(/\[\[([\s\S]*?)\]\]/g, (_match, piece: string) =>
    [...piece.matchAll(/\{\{\s*([\w-]+)\s*\}\}/g)].every((one) => values[one[1] ?? '']?.trim())
      ? piece
      : '',
  );
  return kept.replace(
    /\{\{\s*([\w-]+)\s*\}\}/g,
    (_match, name: string, at: number, whole: string) => {
      const value = values[name]?.trim() || blank;
      // An answer that ends its own sentence, or a date, brings its full
      // stop along; the sentence it goes into has one already.
      const next = whole[at + _match.length];
      return value.endsWith('.') && next === '.' ? value.slice(0, -1) : value;
    },
  );
}

/**
 * Every question the visitor answers: the company first, then what the
 * template itself asks. A contract prints no letterhead, but it names the
 * company in its first sentence, so it may ask for one all the same.
 */
export function questionsFor(document: {
  fields: DocumentField[];
  letterhead: boolean;
  company?: boolean;
}): DocumentField[] {
  if (document.letterhead) return [...HEADER_FIELDS, ...document.fields];
  if (!document.company) return document.fields;
  // A contract has to say where the company is, so there its seat is asked
  // for outright; a letterhead without one is only a shorter letterhead.
  return [
    ...HEADER_FIELDS.map((field) =>
      field.name === HEADER.address ? { ...field, required: true } : field,
    ),
    ...document.fields,
  ];
}

/** The answers as they are to be read, those to questions not asked left out. */
export function writtenAnswers(fields: DocumentField[], answers: Answers): Answers {
  const written: Answers = {};
  for (const field of asked(fields, answers)) {
    written[field.name] = printable((answers[field.name] ?? '').trim(), field.kind);
  }
  return written;
}

export interface WrittenTable {
  columns: { label: string; width: number; right: boolean }[];
  rows: { cells: string[]; sum: boolean }[];
}

/** The width of a page's text, which a table without widths shares out. */
const TEXT_WIDTH = 174.09;

/**
 * A table, out of lines of text.
 *
 * One line is one row and `|` is the edge of a cell. The first line is the
 * headings; a number after a colon is that column's width in millimetres and
 * a minus before it sets the column to the right: `Iznos, RSD :-40`. A row
 * that begins with `=` is the sum.
 */
export function readTable(text: string): WrittenTable {
  const [head = '', ...lines] = text.split('\n').filter((line) => line.trim());
  const named = head.split('|').map((cell) => {
    const [, label = '', right, width] = /^(.*?)(?::\s*(-?)(\d+(?:\.\d+)?))?\s*$/.exec(cell) ?? [];
    return { label: label.trim(), right: right === '-', width: Number(width ?? 0) };
  });
  const given = named.reduce((sum, one) => sum + one.width, 0);
  const open = named.filter((one) => !one.width).length;
  return {
    columns: named.map((one) => ({
      ...one,
      width: one.width || Math.max(10, (TEXT_WIDTH - given) / open),
    })),
    rows: lines.map((line) => {
      const sum = line.trimStart().startsWith('=');
      const cells = (sum ? line.trimStart().slice(1) : line).split('|').map((cell) => cell.trim());
      return { sum, cells: named.map((_one, at) => cells[at] ?? '') };
    }),
  };
}

export interface WrittenBlock {
  kind: BlockKind;
  text: string;
  role?: string;
}

/**
 * The document, part by part, with the answers in it.
 *
 * A part whose condition does not hold is left out, and so is one that came
 * out empty: an unanswered question leaves no hole in the paper. `blank` is
 * what the preview shows where an answer is still missing.
 */
export function compose(
  document: {
    fields: DocumentField[];
    body: DocumentBlock[];
    letterhead: boolean;
    company?: boolean;
  },
  answers: Answers,
  blank = '',
): WrittenBlock[] {
  const written = writtenAnswers(questionsFor(document), answers);
  const out: WrittenBlock[] = [];
  for (const block of document.body) {
    if (!holds(block.when, answers)) continue;
    const text = fill(block.text, written, blank).trim();
    if (!text && block.kind !== 'page') continue;
    const role = fill(block.role ?? '', written, blank).trim();
    out.push({ kind: block.kind, text, ...(role ? { role } : {}) });
  }
  return out;
}

/** The company at the head of the paper, for the preview. */
export function headOf(answers: Answers, today: string) {
  return headerFrom(answers, today);
}

/** `prvi_dan-15` is a day moved by days, `pocetak+24m` by months. */
function dayFrom(against: string, answers: Answers): string {
  const [, name = '', sign, count, months] =
    /^\s*([\w-]*?[A-Za-z_])\s*(?:([+-])\s*(\d+)(m?))?\s*$/.exec(against) ?? [];
  const day = (answers[name] ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return '';
  if (!count) return day;
  const moved = new Date(`${day}T00:00:00.000Z`);
  const by = Number(count) * (sign === '-' ? -1 : 1);
  if (months) moved.setUTCMonth(moved.getUTCMonth() + by);
  else moved.setUTCDate(moved.getUTCDate() + by);
  return moved.toISOString().slice(0, 10);
}

/**
 * What looks like a mistake, by the field it is about.
 *
 * Nothing is said until both sides are there: a warning about a field nobody
 * has reached yet is noise.
 */
export function warnings(checks: DocumentCheck[], answers: Answers): Record<string, string> {
  const out: Record<string, string> = {};
  for (const check of checks) {
    if (out[check.field] || !holds(check.when, answers)) continue;
    const typed = (answers[check.field] ?? '').trim();
    if (!typed) continue;

    let wrong = false;
    if (check.kind === 'before' || check.kind === 'after') {
      const other = dayFrom(check.against, answers);
      if (other) wrong = check.kind === 'before' ? typed < other : typed > other;
    } else {
      const mine = amountOf(typed);
      const other = amountOf((answers[check.against.trim()] ?? check.against).trim());
      if (mine !== null && other !== null) {
        wrong = check.kind === 'less' ? mine < other : mine > other;
      }
    }
    if (wrong) out[check.field] = check.message;
  }
  return out;
}

export { HEADER };
