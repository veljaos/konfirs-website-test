import type { CollectionConfig, Field, GlobalConfig } from 'payload';
import { MARKS_FIELD } from '@/lib/english/marks';
import { READ_FIELD, rememberEnglish, rememberEnglishGlobal } from './hooks/english-marks';

/**
 * Every kind of document whose English is read by visitors.
 *
 * What is only in Serbian is not here: articles, answers, documents, code
 * lists. See `src/lib/i18n/serbian-only.ts`.
 */
export const ENGLISH_COLLECTIONS = [
  'pages',
  'authors',
  'categories',
  'services',
  'servicePriceGroups',
  'servicePrices',
  'industries',
  'programs',
  'glossary',
  'calculators',
  'products',
  'plans',
  'modules',
  'bundles',
  'limits',
  'addOns',
  'courses',
  'guidedForms',
] as const;

export const ENGLISH_GLOBALS = [
  'siteSettings',
  'calculatorParameters',
  'deadlines',
  'statutoryFigures',
  'withdrawal',
] as const;

const has = (list: readonly string[], slug: string) => list.includes(slug);

const fields = (): Field[] => [
  { name: MARKS_FIELD, type: 'json', admin: { hidden: true } },
  {
    name: 'englishState',
    type: 'ui',
    label: 'Engleski',
    admin: {
      position: 'sidebar',
      components: { Field: '@/payload/components/english-state#EnglishState' },
    },
  },
  {
    name: READ_FIELD,
    type: 'checkbox',
    virtual: true,
    label: 'Engleski odgovara srpskom',
    admin: {
      position: 'sidebar',
      description:
        'Označite i sačuvajte kada ste pročitali oba teksta i engleski i dalje važi. Napomena da je zastareo tada nestaje.',
    },
  },
];

export function withEnglish(collection: CollectionConfig): CollectionConfig {
  if (!has(ENGLISH_COLLECTIONS, collection.slug)) return collection;
  return {
    ...collection,
    fields: [...collection.fields, ...fields()],
    hooks: {
      ...collection.hooks,
      beforeChange: [...(collection.hooks?.beforeChange ?? []), rememberEnglish],
    },
  };
}

export function withGlobalEnglish(global: GlobalConfig): GlobalConfig {
  if (!has(ENGLISH_GLOBALS, global.slug)) return global;
  return {
    ...global,
    fields: [...global.fields, ...fields()],
    hooks: {
      ...global.hooks,
      beforeChange: [...(global.hooks?.beforeChange ?? []), rememberEnglishGlobal],
    },
  };
}
