/**
 * Slugs. One implementation, used by the admin when it derives a slug from a
 * title and by the renderer when it gives a heading an anchor, so an address
 * typed into a link and an address generated from a heading can never drift.
 */

import { toSearchLatin } from '@/lib/i18n/transliterate';

// A slug may be a path: /konsalting/dijagnostika is one `pages` document
// whose slug is `konsalting/dijagnostika`, so the separator is kept.
const SLUG_FROM = /[^a-z0-9/]+/g;

/** Turn a title into a slug: Serbian diacritics folded, nothing else kept. */
export function slugify(input: string): string {
  const folded = toSearchLatin(input)
    .replace(/č/g, 'c')
    .replace(/ć/g, 'c')
    .replace(/đ/g, 'd')
    .replace(/š/g, 's')
    .replace(/ž/g, 'z');
  return folded
    .replace(SLUG_FROM, '-')
    .replace(/-*\/-*/g, '/')
    .replace(/\/{2,}/g, '/')
    .replace(/^[-/]+|[-/]+$/g, '');
}
