import { z } from 'zod';

/**
 * Turning a `documents` row and what a visitor typed into an envelope the
 * engine accepts.
 *
 * The row carries three things the admin can change without a deployment:
 * the engine's type key, the fields the visitor fills in, and the body of
 * the document as a list of blocks whose text may name a field in double
 * braces. Nothing about a document type is hard-coded here, and no key is
 * invented: the key is copied out of the engine's own catalogue.
 *
 * The block kinds are the flow vocabulary the act, letter and contract
 * families share. A kind the engine does not know is refused by the engine,
 * not quietly dropped here, so a mistake in the admin shows itself.
 */

export const FIELD_KINDS = ['text', 'textarea', 'date', 'number'] as const;
export type FieldKind = (typeof FIELD_KINDS)[number];

export const BLOCK_KINDS = [
  'preamble',
  'title',
  'text',
  'point',
  'dash',
  'plain',
  'signature',
] as const;
export type BlockKind = (typeof BLOCK_KINDS)[number];

export interface DocumentField {
  name: string;
  label: string;
  kind: FieldKind;
  required: boolean;
  hint?: string;
}

export interface DocumentBlock {
  kind: BlockKind;
  /** The text, which may carry `{{field}}` placeholders. */
  text: string;
  /** For a signature block: who signs. */
  role?: string;
}

export interface EngineDocument {
  type: string;
  number: string;
  fields: DocumentField[];
  body: DocumentBlock[];
  /**
   * Whether the document opens with the issuer's letterhead and a row of
   * meta. The families differ: an act and a letter carry both, a contract
   * carries neither — it names itself in the footer and its parties in its
   * own blocks — and the engine refuses a block its family does not take.
   */
  letterhead: boolean;
}

export interface Issuer {
  name: string;
  lines: string[];
  email: string;
  footer: string;
}

/** Reads the admin's fields off a row, ignoring anything half-filled. */
export function readFields(value: unknown): DocumentField[] {
  if (!Array.isArray(value)) return [];
  const out: DocumentField[] = [];
  for (const entry of value) {
    const row = entry as Record<string, unknown>;
    const name = String(row.name ?? '').trim();
    const label = String(row.label ?? '').trim();
    if (!name || !label) continue;
    const kind = String(row.kind ?? 'text');
    out.push({
      name,
      label,
      kind: (FIELD_KINDS as readonly string[]).includes(kind) ? (kind as FieldKind) : 'text',
      required: row.required !== false,
      ...(typeof row.hint === 'string' && row.hint ? { hint: row.hint } : {}),
    });
  }
  return out;
}

export function readBody(value: unknown): DocumentBlock[] {
  if (!Array.isArray(value)) return [];
  const out: DocumentBlock[] = [];
  for (const entry of value) {
    const row = entry as Record<string, unknown>;
    const kind = String(row.kind ?? '');
    if (!(BLOCK_KINDS as readonly string[]).includes(kind)) continue;
    out.push({
      kind: kind as BlockKind,
      text: String(row.text ?? ''),
      ...(typeof row.role === 'string' && row.role ? { role: row.role } : {}),
    });
  }
  return out;
}

/**
 * What the visitor may send, built from the fields the row declares. A field
 * the row does not declare is not read at all, so a form posted with extra
 * keys cannot put anything into the document.
 */
const SHAPES: Partial<Record<FieldKind, RegExp>> = {
  date: /^\d{4}-\d{2}-\d{2}$/,
  number: /^-?\d+([.,]\d+)?$/,
};

export function formSchema(fields: DocumentField[]): z.ZodType<Record<string, string>> {
  const shape: Record<string, z.ZodType<string>> = {};
  for (const field of fields) {
    const pattern = SHAPES[field.kind];
    shape[field.name] = z
      .string()
      .trim()
      .max(2000)
      // A field nobody has to fill in may be empty; one that is filled in is
      // checked whether it had to be or not.
      .refine((value) => (field.required ? value.length > 0 : true), 'required')
      .refine((value) => value === '' || !pattern || pattern.test(value), field.kind);
  }
  return z.object(shape).strip() as unknown as z.ZodType<Record<string, string>>;
}

/** `{{name}}` becomes what the visitor typed; an unknown name becomes nothing. */
export function fill(text: string, values: Record<string, string>): string {
  return text.replace(/\{\{\s*([\w-]+)\s*\}\}/g, (_match, name: string) => values[name] ?? '');
}

/**
 * What a typed value looks like inside a sentence.
 *
 * A date is the one that cannot be left alone: the visitor's field hands
 * back `2026-12-31`, which no Serbian document prints. The engine can write
 * a date itself, but only where a whole value stands on its own — in a meta
 * row or a cell — and not in the middle of a sentence, so a date that goes
 * into a sentence is written here, in the short numeric form that is
 * grammatical whatever the sentence around it does.
 */
export function printable(value: string, kind: FieldKind): string {
  if (kind !== 'date' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const [year, month, day] = value.split('-');
  return `${Number(day)}.${Number(month)}.${year}.`;
}

/**
 * A date the engine writes itself, so it is printed the way every other date
 * in the document is, in the document's own script.
 */
function engineDate(value: string): { format: 'date'; value: string; style: 'long' } {
  return { format: 'date', value, style: 'long' };
}

export function buildEnvelope(
  document: EngineDocument,
  values: Record<string, string>,
  issuer: Issuer,
  options: { number?: string; today?: string } = {},
): Record<string, unknown> {
  const today = options.today ?? new Date().toISOString().slice(0, 10);

  const blocks: Record<string, unknown>[] = document.letterhead
    ? [
        { k: 'letterhead', gap: 0, name: issuer.name, lines: issuer.lines },
        {
          k: 'meta',
          gap: 5,
          rows: [
            { key: 'number', value: options.number ?? document.number },
            { key: 'date', value: engineDate(today) },
          ],
        },
      ]
    : [];

  // Every answer is written the way it is to be read before it goes into a
  // sentence; see `printable`.
  const written: Record<string, string> = {};
  for (const field of document.fields) {
    written[field.name] = printable(values[field.name] ?? '', field.kind);
  }

  for (const block of document.body) {
    const text = fill(block.text, written).trim();
    if (!text) continue;
    if (block.kind === 'title') {
      blocks.push({ k: 'title', gap: 5.04, lines: text.split('\n').filter(Boolean) });
      continue;
    }
    if (block.kind === 'signature') {
      blocks.push({
        k: 'signature',
        gap: 9,
        role: block.role ?? '',
        lines: text.split('\n').filter(Boolean),
        area: true,
      });
      continue;
    }
    blocks.push({ k: block.kind, gap: block.kind === 'preamble' ? 4.8 : 5.04, text });
  }

  return {
    type: document.type,
    schemaVersion: '1',
    locale: { lang: 'sr', script: 'Latn' },
    issuer: { name: issuer.name, email: issuer.email },
    options: { pdfStandard: 'a-2b' },
    document: {
      number: options.number ?? document.number,
      footer: issuer.footer,
      blocks,
    },
  };
}

/**
 * The issuer block, from the billing settings. A detail that has not been
 * filled in is left out rather than printed as an empty line: a letterhead
 * with a blank row under the name looks like a fault in the document.
 */
export function issuerFrom(
  billing: {
    companyName?: string | null;
    address?: string | null;
    city?: string | null;
    pib?: string | null;
    mb?: string | null;
  },
  email: string,
): Issuer {
  const name = billing.companyName?.trim() ?? '';
  const lines = [
    billing.address?.trim(),
    billing.city?.trim(),
    billing.pib?.trim() ? `PIB: ${billing.pib.trim()}` : '',
    billing.mb?.trim() ? `MB: ${billing.mb.trim()}` : '',
  ].filter((line): line is string => Boolean(line));

  const footer = [name, billing.mb?.trim() ? `MB: ${billing.mb.trim()}` : '', email]
    .filter(Boolean)
    .join(' · ');

  return { name, lines, email, footer };
}
