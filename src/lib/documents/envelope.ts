import { z } from 'zod';
import { today as todayInSerbia } from '@/lib/time/day';
import {
  BLOCK_KINDS,
  CHECK_KINDS,
  FIELD_KINDS,
  amountOf,
  asked,
  compose,
  readTable,
  type Answers,
  type BlockKind,
  type CheckKind,
  type DocumentBlock,
  type DocumentCheck,
  type DocumentField,
  type FieldKind,
} from './compose';
import { headerFrom, HEADER_NAMES, type DocumentHeader } from './header';

export { BLOCK_KINDS, FIELD_KINDS, fill, printable, questionsFor } from './compose';
export type { BlockKind, DocumentBlock, DocumentField, FieldKind } from './compose';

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

export interface EngineDocument {
  type: string;
  fields: DocumentField[];
  body: DocumentBlock[];
  /**
   * Whether the document opens with the issuer's letterhead and a row of
   * meta. The families differ: an act and a letter carry both, a contract
   * carries neither — it names itself in the footer and its parties in its
   * own blocks — and the engine refuses a block its family does not take.
   */
  letterhead: boolean;
  /** Ask for the company anyway, for a contract that names it in a sentence. */
  company?: boolean;
}

/**
 * The one line at the foot of a generated document, if there is one.
 *
 * It is the tool's only mark on somebody else's paper, it is short, and it
 * can be switched off in the admin. It never carries Konfirs's PIB, matični
 * broj or address: those belong to the company whose document it is.
 */
export interface DocumentFooter {
  show: boolean;
  line: string;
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
    // A template may not name a field the head already asks for: the head's
    // answer would be overwritten by the template's, and the letterhead
    // would then print whatever the template meant by that word.
    if (HEADER_NAMES.includes(name)) continue;
    const kind = String(row.kind ?? 'text');
    out.push({
      name,
      label,
      kind: (FIELD_KINDS as readonly string[]).includes(kind) ? (kind as FieldKind) : 'text',
      required: row.required !== false,
      ...(typeof row.hint === 'string' && row.hint ? { hint: row.hint } : {}),
      ...(typeof row.group === 'string' && row.group ? { group: row.group } : {}),
      ...(typeof row.when === 'string' && row.when ? { when: row.when } : {}),
      ...(kind === 'select' ? { options: readOptions(row.options) } : {}),
    });
  }
  return out;
}

/** One answer a line, as the admin types them. */
function readOptions(value: unknown): { value: string; label: string }[] {
  return String(value ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => ({ value: line, label: line }));
}

/**
 * The fields with their names, conditions and answers as they are stored,
 * and the words a reader sees in the script of the page. A condition is read
 * against what the form sends, so an answer turned into Cyrillic on its way
 * to the page would match nothing.
 */
export function inScript(stored: DocumentField[], shown: DocumentField[]): DocumentField[] {
  return stored.map((field, at) => {
    const seen = shown[at];
    if (!seen) return field;
    return {
      ...field,
      label: seen.label,
      ...(seen.hint ? { hint: seen.hint } : {}),
      ...(seen.group ? { group: seen.group } : {}),
      ...(field.options
        ? {
            options: field.options.map((option, place) => ({
              value: option.value,
              label: seen.options?.[place]?.label ?? option.label,
            })),
          }
        : {}),
    };
  });
}

export function readChecks(value: unknown): DocumentCheck[] {
  if (!Array.isArray(value)) return [];
  const out: DocumentCheck[] = [];
  for (const entry of value) {
    const row = entry as Record<string, unknown>;
    const kind = String(row.kind ?? '');
    const field = String(row.field ?? '').trim();
    const against = String(row.against ?? '').trim();
    const message = String(row.message ?? '').trim();
    if (!field || !against || !message) continue;
    if (!(CHECK_KINDS as readonly string[]).includes(kind)) continue;
    out.push({
      field,
      against,
      message,
      kind: kind as CheckKind,
      ...(typeof row.when === 'string' && row.when ? { when: row.when } : {}),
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
      ...(typeof row.when === 'string' && row.when ? { when: row.when } : {}),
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

export function formSchema(
  declared: DocumentField[],
  answers: Answers = {},
): z.ZodType<Record<string, string>> {
  // A question that was not asked is neither missing nor read.
  const fields = asked(declared, answers);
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
      .refine((value) => value === '' || !pattern || pattern.test(value), field.kind)
      .refine(
        (value) => value === '' || field.kind !== 'amount' || amountOf(value) !== null,
        'amount',
      )
      .refine(
        (value) =>
          value === '' || !field.options || field.options.some((option) => option.value === value),
        'select',
      );
  }
  return z.object(shape).strip() as unknown as z.ZodType<Record<string, string>>;
}

/**
 * The date in the head, `23.12.2026.`, as every other date we write. The
 * engine's long form spells the month out, "23. decembra 2026. godine".
 */
function engineDate(value: string): { format: 'date'; value: string; style: 'short' } {
  return { format: 'date', value, style: 'short' };
}

export function buildEnvelope(
  document: EngineDocument,
  values: Record<string, string>,
  footer: DocumentFooter,
  options: { today?: string } = {},
): Record<string, unknown> {
  const today = options.today ?? todayInSerbia();
  const head: DocumentHeader = headerFrom(values, today);

  const blocks: Record<string, unknown>[] = document.letterhead
    ? [
        { k: 'letterhead', gap: 0, name: head.name, lines: head.lines },
        {
          k: 'meta',
          gap: 5,
          rows: [
            // The number is the company's own, out of its own book, and most
            // companies keep none: an empty row is left out rather than
            // printed blank.
            ...(head.number ? [{ key: 'number', value: head.number }] : []),
            { key: 'date', value: engineDate(head.date) },
          ],
        },
      ]
    : [];

  blocks.push(...draw(document, values));

  return {
    type: document.type,
    schemaVersion: '1',
    locale: { lang: 'sr', script: 'Latn' },
    // Whoever is making the document issues it. Konfirs is the tool.
    // A contract names nobody at its head, so the visitor's own name for it
    // stands there: the engine asks for an issuer whatever the document is.
    issuer: { name: head.name || document.type },
    options: { pdfStandard: 'a-2b' },
    document: {
      // A contract's number is printed at the foot with its word before it.
      number:
        head.number && document.type.startsWith('contract.') ? `Broj ${head.number}` : head.number,
      footer: footer.show ? footer.line : '',
      blocks,
    },
  };
}

/**
 * Space above a block, in millimetres. These are the distances of the
 * engine's own approved samples, which is where they were read from.
 */
const GAP: Record<Exclude<BlockKind, 'page'>, number> = {
  preamble: 4.8,
  title: 5.04,
  number: 4.8,
  article: 4.8,
  subsection: 4.8,
  text: 5.04,
  point: 5.04,
  'numbered-sub': 0,
  dash: 5.04,
  plain: 5.04,
  table: 2,
  signature: 9,
  'signature-row': 9.6,
};

/**
 * More space than a page has. The engine drops the space above whatever
 * starts a page, so a block that asks for this much of it starts the next
 * one: the flow families have no page break of their own.
 */
const NEXT_PAGE = 400;

/** The body, in the engine's own blocks. */
function draw(document: EngineDocument, values: Answers): Record<string, unknown>[] {
  const contract = document.type.startsWith('contract.');
  const out: Record<string, unknown>[] = [];
  let turned = false;
  // An article stays with the sentence under it, and the last one with the
  // signatures: a page that holds nothing but two signatures proves nothing.
  let keep = 0;
  let heading = false;
  let sentence = false;

  for (const block of compose(document, values)) {
    if (block.kind === 'page') {
      turned = true;
      continue;
    }
    const lines = block.text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const base =
      contract && block.kind === 'title'
        ? 10.07
        : block.kind === 'table' && out.at(-1)?.k === 'table'
          ? 9
          : GAP[block.kind];
    const gap = turned ? NEXT_PAGE : heading ? 0 : base;
    if (block.kind === 'article') keep += 1;
    const held =
      block.kind === 'article' || heading || (sentence && block.kind === 'signature-row')
        ? { keep }
        : {};
    sentence = heading && !turned;
    heading = block.kind === 'article';
    turned = false;

    switch (block.kind) {
      case 'title':
      case 'article':
      case 'number':
        out.push({ k: block.kind, gap, ...held, lines });
        break;
      case 'numbered-sub':
        lines.forEach((text, at) => out.push({ k: 'numbered-sub', gap: at ? 0 : gap, text }));
        break;
      case 'signature':
        out.push({ k: 'signature', gap, role: block.role ?? '', lines, area: true });
        break;
      case 'signature-row':
        out.push({
          k: 'signature-row',
          gap,
          ...held,
          n: 2,
          signatures: lines.map((line) => {
            const [role = '', ...names] = line.split('|').map((one) => one.trim());
            const signed = names.filter(Boolean);
            return { role, lines: signed.length ? signed : [' '], area: true };
          }),
        });
        break;
      case 'table': {
        const table = readTable(block.text);
        out.push({
          k: 'table',
          gap,
          columns: table.columns.map((one) => ({
            label: one.label,
            width: one.width,
            ...(one.right ? { align: 'right' } : {}),
          })),
          rows: table.rows.map((row) => ({ cells: row.cells, ...(row.sum ? { sum: true } : {}) })),
        });
        break;
      }
      default:
        out.push({ k: block.kind, gap, ...held, text: block.text });
    }
  }
  return out;
}
