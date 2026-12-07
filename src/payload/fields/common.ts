import type { CollectionConfig, Field } from 'payload';
import { SITE_KEYS, SITES } from '@/lib/site';
import type { ACCESS_LEVELS } from '@/lib/access';
import { toSearchLatin } from '@/lib/i18n/transliterate';

/** The site a document belongs to. Every collection with public pages has one. */
export function siteField(options: { required?: boolean; defaultValue?: string } = {}): Field {
  return {
    name: 'site',
    type: 'select',
    required: options.required ?? true,
    defaultValue: options.defaultValue ?? 'www',
    index: true,
    options: SITE_KEYS.map((key) => ({ label: SITES[key].name, value: key })),
    admin: {
      position: 'sidebar',
      description: 'Which host this document belongs to.',
    },
  };
}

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

/**
 * A slug, localized because a page has its own address per language, indexed
 * because every public route looks a document up by it. Uniqueness is checked
 * per site and locale in a hook, which a plain unique index cannot express.
 */
export function slugField(from = 'title'): Field {
  return {
    name: 'slug',
    type: 'text',
    required: true,
    localized: true,
    index: true,
    admin: {
      position: 'sidebar',
      description: 'The last part of the address. Lower case, words joined by hyphens.',
    },
    hooks: {
      beforeValidate: [
        ({ value, data }) => {
          if (typeof value === 'string' && value.trim()) return slugify(value);
          const source = (data as Record<string, unknown> | undefined)?.[from];
          return typeof source === 'string' ? slugify(source) : value;
        },
      ],
    },
  };
}

/** Per-page search engine fields. Defaults come from the document itself. */
export function seoField(): Field {
  return {
    name: 'seo',
    type: 'group',
    label: 'Search engines',
    admin: { description: 'Left empty, the title and the first paragraph are used.' },
    fields: [
      { name: 'title', type: 'text', localized: true, maxLength: 70 },
      { name: 'description', type: 'textarea', localized: true, maxLength: 180 },
      {
        name: 'noindex',
        type: 'checkbox',
        defaultValue: false,
        label: 'Keep this page out of search engines',
      },
      { name: 'ogImage', type: 'upload', relationTo: 'media' },
    ],
  };
}

/** Which readers may see a thing. The levels live in lib/access. */
export function accessField(defaultValue: (typeof ACCESS_LEVELS)[number] = 'public'): Field {
  return {
    name: 'access',
    type: 'select',
    required: true,
    defaultValue,
    index: true,
    options: [
      { label: 'Open to everyone', value: 'public' },
      { label: 'Needs an account', value: 'email' },
      { label: 'Needs a subscription', value: 'subscription' },
    ],
    admin: { position: 'sidebar' },
  };
}

/**
 * Validity, shown to the reader as "Važi za 2027.". Anything that quotes a
 * rate or an amount carries it, so a reader is never left guessing whether a
 * number is this year's.
 */
export function validityFields(): Field {
  return {
    type: 'row',
    fields: [
      {
        name: 'validFrom',
        type: 'date',
        admin: { date: { pickerAppearance: 'dayOnly' }, width: '50%' },
      },
      {
        name: 'validUntil',
        type: 'date',
        admin: { date: { pickerAppearance: 'dayOnly' }, width: '50%' },
      },
    ],
  };
}

/** A line that marks seeded copy so it can be found and replaced. */
export function placeholderField(): Field {
  return {
    name: 'placeholderNote',
    type: 'text',
    admin: {
      position: 'sidebar',
      description: 'Seeded copy is marked [PLACEHOLDER] here. Clear it once the copy is real.',
    },
  };
}

/** Fields every public collection shares, in the order an editor reads them. */
export function publicDefaults(options: { slugFrom?: string } = {}): Field[] {
  return [siteField(), slugField(options.slugFrom), placeholderField()];
}

/** Add `site` and `slug` to a collection's admin list columns. */
export function listColumns(...extra: string[]): CollectionConfig['admin'] {
  return { defaultColumns: ['title', ...extra, 'site', 'updatedAt'], useAsTitle: 'title' };
}
