/**
 * Serbian script at render time. The content is authored once, in Latin; a
 * reader who asks for Cyrillic gets the same content converted on the server.
 * Two places apply it: the UI string catalogue (see request.ts) and every
 * string that comes out of the database (see `applyScript`).
 */

import { latinToCyrillic } from './transliterate';
import { DEFAULT_SCRIPT, SCRIPT_AWARE_LOCALES, type Locale, type Script } from './locales';

export const SCRIPT_HEADER = 'x-konfirs-script';
export const SITE_HEADER = 'x-konfirs-site';
export const LOCALE_HEADER = 'x-konfirs-locale';
export const PATH_HEADER = 'x-konfirs-path';

export function scriptApplies(locale: Locale, script: Script): boolean {
  return script === 'cir' && SCRIPT_AWARE_LOCALES.includes(locale);
}

/** Convert one string if, and only if, this locale and script call for it. */
export function renderScript(value: string, locale: Locale, script: Script): string {
  return scriptApplies(locale, script) ? latinToCyrillic(value) : value;
}

/**
 * Walk a value fetched from the database and convert every string in it.
 * Keys are left alone: they are identifiers, not reading matter. Values that
 * are plainly not reading matter are skipped by key name.
 */
export const NEVER_CONVERTED_KEYS = new Set([
  'id',
  'slug',
  'url',
  'href',
  'filename',
  'mimeType',
  'email',
  'pib',
  'code',
  'kind',
  'use',
  'supportLevel',
  'askedFrom',
  'status',
  'variant',
  'blockType',
  'blockName',
  'site',
  'locale',
  'createdAt',
  'updatedAt',
  'publishedAt',
  'password',
  'hash',
  'ipsQr',
  'proformaNumber',
  // Select values. They are machine words that happen to be strings, and a
  // transliterated one stops matching the code that reads it: an `audience`
  // of "owners" turned into Cyrillic made a course for owners read as a
  // course for accountants.
  '_status',
  'action',
  'audience',
  'composition',
  'state',
  'chooseBy',
  'icon',
  'period',
  'spacing',
  'valueGroup',
  'access',
  'scanStatus',
  'customerType',
  'formKind',
  'askedFor',
  'roles',
  'sites',
  'profile',
  'cadence',
  'cta',
  'signedAs',
  'tone',
  'level',
  'type',
  'columns',
  'side',
  // Konfirs Akademija. A training's shape, its price model, its completion
  // rule and the proctoring level of a test are all machine words read back
  // by code; so is the payment method on an order.
  'format',
  'pricing',
  // The programs of /programi: the brand, the licence, the release channel,
  // the platform and the architecture are all read back by code, and the
  // checksum is a checksum.
  'brand',
  'licenceKind',
  'channel',
  'platform',
  'architecture',
  'sha256',
  'lessonOrder',
  'rule',
  'documentKind',
  'source',
  'proctoring',
  'flag',
  'stream',
  'layout',
  'ratio',
  'method',
  'paymentStatus',
  'builtIn',
  'video',
  // A learner's gender and the language a document is printed in: both are
  // read back by the document worker, which agrees the verb and picks the
  // alphabet from them.
  'grammaticalGender',
  'documentLocale',
  'lang',
  'fingerprint',
  // Codes, not words: a manifest code is the name of a file, and a row key
  // is what keeps a list from re-keying itself on every render.
  'asset',
  'secondAsset',
  'thirdAsset',
  'key',
  // On which question another one hangs, and at which answer.
  'dependsOn',
  'dependsValue',
  'demoUrl',
  // A link inside rich text keeps its settings in a plain `fields` object,
  // which carries no version number and so is not recognised as a node.
  'linkType',
  'relationTo',
  'rel',
  'target',
  'series',
  'sentHow',
  'delimiter',
  'deadlineProfile',
  'profiles',
  'recurrence',
  'network',
  // The catalogue: what a price is, what a bundle holds, where a button goes.
  'ctaHref',
  'basis',
  'clientKind',
  'opens',
]);

/**
 * A moment, as the database gives it. Known by its shape and not by the name
 * of its field, because there are fifty such fields: the T and the Z in it
 * are letters, and with Cyrillic ones it is no longer a date. A seminar that
 * starts in February said „at your own pace” in Cyrillic because of that.
 */
const MOMENT = /^\d{4}-\d{2}-\d{2}T[\d:.]+(?:Z|[+-]\d{2}:?\d{2})$/;

/**
 * The only two keys in a rich-text node that hold reading matter. Everything
 * else a node carries is machine vocabulary: the `tag` of a heading, the
 * `listType` of a list, `direction`, `format`, `mode`, `style`, the
 * `language` of a code block. A converted `h2` becomes `х2`, which is not a
 * tag any renderer knows, and the page answers 500 -- which is exactly what
 * every article did in Cyrillic until this was written.
 */
const LEXICAL_TEXT_KEYS = new Set(['text', 'altText']);

/**
 * A rich-text node, as the editor stores it: a kind and a format version.
 * Payload documents have neither together, so nothing else is caught by it.
 */
function isLexicalNode(value: Record<string, unknown>): boolean {
  return typeof value.type === 'string' && typeof value.version === 'number';
}

/**
 * A machine value is a single word, or a list of them. The key names above
 * are not unique to one field: `cta` is a select on a post and a group with
 * a label on a section, and `columns` is a select on the cards and a list of
 * table headings. So the key says what to leave alone only when the value
 * beside it is the kind of thing a select holds; anything with structure in
 * it is read as content and converted.
 */
function isMachineValue(value: unknown): boolean {
  if (typeof value === 'string') return true;
  if (Array.isArray(value)) return value.every((entry) => typeof entry === 'string');
  return false;
}

export function applyScript<T>(value: T, locale: Locale, script: Script): T {
  const cyrillic = scriptApplies(locale, script);
  const pictured =
    cyrillic || locale === 'en'
      ? withPictures(value, cyrillic ? 'cyrillicVersion' : 'englishVersion')
      : value;
  return (cyrillic ? convert(pictured) : pictured) as T;
}

/**
 * Pictures with words in them can have a file for each version of the site,
 * chosen in the library beside the picture itself. Where the right one is
 * there it takes the picture's place, here rather than in every section, and
 * keeps the first one's alt text.
 */
function withPictures(value: unknown, field: 'cyrillicVersion' | 'englishVersion'): unknown {
  if (Array.isArray(value)) return value.map((item) => withPictures(item, field));
  if (!value || typeof value !== 'object' || value instanceof Date) return value;
  const record = value as Record<string, unknown>;
  const other = record[field] as Record<string, unknown> | null | undefined;
  if (typeof record.url === 'string' && other && typeof other === 'object' && other.url) {
    return { ...other, id: record.id, alt: record.alt, credit: record.credit };
  }
  return Object.fromEntries(
    Object.entries(record).map(([key, item]) => [key, withPictures(item, field)]),
  );
}

function convert(value: unknown): unknown {
  if (typeof value === 'string') return MOMENT.test(value) ? value : latinToCyrillic(value);
  if (Array.isArray(value)) return value.map(convert);
  if (value && typeof value === 'object') {
    if (value instanceof Date) return value;
    const record = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};

    // A rich-text node is read the other way round: a string is machine
    // vocabulary unless it is named as reading matter. A node can hold a
    // Payload block in `fields`, so the walk carries on as usual beneath it.
    if (isLexicalNode(record)) {
      for (const [key, item] of Object.entries(record)) {
        out[key] =
          typeof item === 'string'
            ? LEXICAL_TEXT_KEYS.has(key)
              ? latinToCyrillic(item)
              : item
            : convert(item);
      }
      return out;
    }

    for (const [key, item] of Object.entries(record)) {
      out[key] = NEVER_CONVERTED_KEYS.has(key) && isMachineValue(item) ? item : convert(item);
    }
    return out;
  }
  return value;
}

export function normaliseScript(value: string | undefined | null): Script {
  return value === 'cir' ? 'cir' : DEFAULT_SCRIPT;
}
