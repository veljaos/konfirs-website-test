import { isUnread } from '@/lib/blocks/placeholders';
import { toPlain } from './rich-text';
import { writeNumber } from './numbers';

/**
 * Every text a person writes, found by walking the configuration.
 *
 * Nothing here knows the names of the pages or the blocks. The walk follows
 * the fields as Payload has them, so a block added next month is in the
 * next export without anybody remembering this file. What is named is only
 * what stays out: addresses, keys and codes, which look like text to the
 * database and are not text to a reader.
 */

export interface FieldLike {
  type: string;
  name?: string;
  label?: unknown;
  localized?: boolean;
  hidden?: boolean;
  admin?: { hidden?: boolean; readOnly?: boolean };
  fields?: FieldLike[];
  tabs?: { name?: string; fields: FieldLike[]; localized?: boolean }[];
  blocks?: { slug: string; labels?: { singular?: unknown }; fields: FieldLike[] }[];
}

export interface Leaf {
  /** `blocks[2:faq].items[0].answer`. The block's name guards the number. */
  path: string;
  /** The same place in the words the admin uses. */
  label: string;
  kind: 'text' | 'rich' | 'number';
  /** Whether each language has its own value. */
  localized: boolean;
  text: string;
  locked: string | null;
  placeholder: boolean;
  price: boolean;
}

/** Text to the database, not to a reader. A slug is an address: changing it breaks links. */
const NOT_TEXT = new Set([
  'id',
  'slug',
  'blockName',
  'blockType',
  'anchor',
  'href',
  'url',
  'link',
  'path',
  'key',
  'code',
  'asset',
  'secondAsset',
  'thirdAsset',
  'category',
  'topic',
  'placeholderNote',
  'reviewNote',
  'token',
  'version',
  'platform',
  'spdx',
  'linkedin',
  'authorityUrl',
  'data',
  'quitPassword',
  'joinLink',
  'meetEventId',
  'trailerVideoId',
  'numberPrefix',
  'senderEmail',
  'signatureName',
  'linkedinOrganisationId',
  'plan',
  'covers',
  'pib',
  'mb',
  'engineType',
  'formKind',
]);
const isAddress = (name: string, path: string) =>
  NOT_TEXT.has(name) ||
  /Url$|Href$|Id$/.test(name) ||
  // What a document's template calls its blank. The label beside it is the text.
  /^engineFields\[\d+\]\.name$/.test(path);

/** Fields whose whole value is an amount, whatever type they are. */
const PRICE = new Set(['price', 'clientPrice', 'regularPrice', 'priceNet', 'cost', 'amount']);

/** Numbers of these globals and collections are figures people pay or count by. */
const FIGURES = new Set(['calculatorParameters', 'statutoryFigures']);

/** An amount of money inside a sentence. */
const MONEY =
  /\d[\d.,]*[\s\u00a0]*(rsd|din|dinar[a-z]*|eur|evr[a-z]*|€)(?![\p{L}])|(rsd|eur|€)[\s\u00a0]*\d/iu;

const label = (field: { label?: unknown }, fallback: string): string => {
  const said = field.label;
  if (typeof said === 'string') return said;
  if (said && typeof said === 'object') {
    const first = Object.values(said as Record<string, unknown>).find(
      (one) => typeof one === 'string',
    );
    if (first) return first as string;
  }
  return fallback;
};

type Row = Record<string, unknown>;

export function leavesOf(collection: string, fields: FieldLike[], doc: Row): Leaf[] {
  const out: Leaf[] = [];

  const visit = (
    list: FieldLike[],
    row: Row,
    path: string,
    said: string,
    inLocale: boolean,
    deep: boolean,
  ) => {
    for (const field of list) {
      if (field.hidden || field.admin?.hidden) continue;
      const name = field.name ?? '';
      const at = path ? `${path}.${name}` : name;
      const value = row[name];
      const words = label(field, name);
      const called = said ? `${said} → ${words}` : words;
      const localized = inLocale || field.localized === true;

      if (field.type === 'tabs') {
        for (const tab of field.tabs ?? []) {
          if (!tab.name) visit(tab.fields, row, path, said, inLocale, deep);
          else {
            const inner = (row[tab.name] ?? {}) as Row;
            const prefix = path ? `${path}.${tab.name}` : tab.name;
            visit(tab.fields, inner, prefix, said, inLocale || tab.localized === true, deep);
          }
        }
      } else if (!name && field.fields) {
        visit(field.fields, row, path, said, inLocale, deep);
      } else if (field.type === 'group' && field.fields) {
        visit(field.fields, (value ?? {}) as Row, at, called, localized, deep);
      } else if (field.type === 'array' && field.fields) {
        (Array.isArray(value) ? (value as Row[]) : []).forEach((item, index) => {
          visit(
            field.fields!,
            item,
            `${at}[${String(index)}]`,
            `${called} ${String(index + 1)}`,
            localized,
            true,
          );
        });
      } else if (field.type === 'blocks') {
        (Array.isArray(value) ? (value as Row[]) : []).forEach((item, index) => {
          const block = field.blocks?.find((one) => one.slug === item.blockType);
          if (!block) return;
          visit(
            block.fields,
            item,
            `${at}[${String(index)}:${block.slug}]`,
            `${String(index + 1)}. ${label({ label: block.labels?.singular }, block.slug)}`,
            localized,
            true,
          );
        });
      } else {
        add(field, name, at, called, value, localized, deep);
      }
    }
  };

  const add = (
    field: FieldLike,
    name: string,
    path: string,
    called: string,
    value: unknown,
    localized: boolean,
    deep: boolean,
  ) => {
    const text = field.type === 'text' || field.type === 'textarea';
    const rich = field.type === 'richText';
    const number = field.type === 'number';
    if (!text && !rich && !number) return;
    if (isAddress(name, path)) return;
    const amount = PRICE.has(name) || (number && FIGURES.has(collection) && name !== 'year');
    if (number && !amount) return;

    const plain = rich
      ? toPlain(value)
      : {
          text:
            typeof value === 'number' ? writeNumber(value) : typeof value === 'string' ? value : '',
          locked: null,
        };
    // An empty field inside a section is a line that section does without,
    // and there are thousands. An empty field of the document itself, or an
    // empty price, is something missing.
    if (!plain.text && deep && !amount) return;

    out.push({
      path,
      label: called,
      kind: rich ? 'rich' : number ? 'number' : 'text',
      localized,
      text: plain.text,
      locked: plain.locked ?? (field.admin?.readOnly ? 'polje koje se ne menja rukom' : null),
      placeholder: isUnread(plain.text),
      price: amount || MONEY.test(plain.text),
    });
  };

  visit(fields, doc, '', '', false, false);
  return out;
}

const STEP = /^([^[\]]+)(?:\[(\d+)(?::([^\]]+))?\])?$/;

/**
 * Write one value at a path, in place. Says no when the place is not what
 * it was: a section moved or was removed since the export.
 */
export function writeAt(doc: Row, path: string, value: unknown): boolean {
  const steps = path.split('.');
  let here: Row = doc;
  for (const [index, step] of steps.entries()) {
    const [, name, place, block] = STEP.exec(step) ?? [];
    if (!name) return false;
    if (index === steps.length - 1) {
      here[name] = value;
      return true;
    }
    if (place === undefined) {
      here[name] ??= {};
      here = here[name] as Row;
      continue;
    }
    const list = here[name];
    const item = Array.isArray(list) ? (list[Number(place)] as Row | undefined) : undefined;
    if (!item || (block && item.blockType !== block)) return false;
    here = item;
  }
  return false;
}
