import type { CollectionConfig } from 'payload';
import { editorForTheirSites, publishedOrStaff } from '../access';
import { placeholderField, seoField, siteField, slugField } from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';

/**
 * Rule 7 of the acceptance list: no jargon without one sentence of plain
 * explanation. `oneLiner` is that sentence, and it is what a tooltip shows.
 */
export const Glossary: CollectionConfig = {
  slug: 'glossary',
  labels: { singular: 'Pojam', plural: 'Rečnik' },
  admin: { group: 'Sadržaj', useAsTitle: 'term', defaultColumns: ['term', 'site', '_status'] },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  hooks: {
    beforeValidate: [uniqueSlugPerSiteAndLocale('glossary')],
    afterChange: [indexOnChange],
    afterDelete: [dropFromIndex],
  },
  fields: [
    siteField({ defaultValue: 'insights' }),
    { name: 'term', type: 'text', localized: true, required: true },
    slugField('term'),
    placeholderField(),
    {
      name: 'oneLiner',
      type: 'textarea',
      localized: true,
      required: true,
      admin: {
        description: 'Jedna rečenica, bez stručnih reči u njoj. To je ono što se vidi u oblačiću.',
      },
    },
    { name: 'body', type: 'richText', localized: true },
    { name: 'relatedTerms', type: 'relationship', relationTo: 'glossary', hasMany: true },
    {
      name: 'calculators',
      label: 'Kalkulatori',
      type: 'relationship',
      relationTo: 'calculators',
      hasMany: true,
      admin: {
        description: 'Kalkulator koji radi ono što pojam objašnjava. Stoji na dnu pojma, kao veza.',
      },
    },
    seoField(),
  ],
};
