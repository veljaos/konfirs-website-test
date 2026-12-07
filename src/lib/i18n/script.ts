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
  'chooseBy',
  'icon',
  'period',
  'spacing',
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
  'tone',
  'level',
  'type',
]);

export function applyScript<T>(value: T, locale: Locale, script: Script): T {
  if (!scriptApplies(locale, script)) return value;
  return convert(value) as T;
}

function convert(value: unknown): unknown {
  if (typeof value === 'string') return latinToCyrillic(value);
  if (Array.isArray(value)) return value.map(convert);
  if (value && typeof value === 'object') {
    if (value instanceof Date) return value;
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      out[key] = NEVER_CONVERTED_KEYS.has(key) ? item : convert(item);
    }
    return out;
  }
  return value;
}

export function normaliseScript(value: string | undefined | null): Script {
  return value === 'cir' ? 'cir' : DEFAULT_SCRIPT;
}
