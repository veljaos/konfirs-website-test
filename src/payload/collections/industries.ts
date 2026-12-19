import type { CollectionConfig } from 'payload';
import { editorForTheirSites, publishedOrStaff } from '../access';
import { placeholderField, seoField, slugField } from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';
import { searchFields } from '../fields/search';

/**
 * One page per trade, at /knjigovodstvo-za/[slug] on the main host: what is
 * particular about its books, the mistakes that keep coming back, how VAT and
 * fiscalisation sit for it.
 */
export const Industries: CollectionConfig = {
  slug: 'industries',
  labels: { singular: 'Delatnost', plural: 'Delatnosti' },
  admin: { group: 'Sadržaj', useAsTitle: 'name', defaultColumns: ['name', 'code', '_status'] },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  hooks: {
    beforeValidate: [uniqueSlugPerSiteAndLocale('industries')],
    afterChange: [indexOnChange],
    afterDelete: [dropFromIndex],
  },
  fields: [
    { name: 'name', type: 'text', localized: true, required: true },
    slugField('name'),
    placeholderField(),
    {
      name: 'code',
      type: 'text',
      index: true,
      admin: { description: 'Šifra delatnosti. Po njoj upitnik prepoznaje delatnost.' },
    },
    { name: 'summary', type: 'textarea', localized: true },
    { name: 'specifics', type: 'richText', localized: true },
    { name: 'typicalMistakes', type: 'richText', localized: true },
    { name: 'vatNotes', type: 'textarea', localized: true },
    {
      name: 'fiscalization',
      type: 'checkbox',
      defaultValue: false,
      label: 'Fiskalni računi se primenjuju',
    },
    { name: 'body', type: 'richText', localized: true },
    seoField(),
    searchFields(),
  ],
};
