import type { CollectionConfig } from 'payload';
import { editorForTheirSites, publishedOrStaff } from '../access';
import { placeholderField, seoField, siteField, slugField } from '../fields/common';
import { readBeforePublishing } from '../hooks/publish-guards';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';
import { searchFields } from '../fields/search';

export const CaseStudies: CollectionConfig = {
  slug: 'caseStudies',
  labels: { singular: 'Primer iz prakse', plural: 'Primeri iz prakse' },
  admin: {
    group: 'Sadržaj',
    useAsTitle: 'title',
    defaultColumns: ['title', 'company', 'site', '_status'],
  },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  hooks: {
    // A study says what was done for somebody. The seeded ones are invented,
    // so the note on them has to go before one of them can be published.
    beforeValidate: [uniqueSlugPerSiteAndLocale('caseStudies'), readBeforePublishing],
    afterChange: [indexOnChange],
    afterDelete: [dropFromIndex],
  },
  fields: [
    siteField(),
    { name: 'title', type: 'text', localized: true, required: true },
    slugField(),
    placeholderField(),
    {
      name: 'company',
      type: 'text',
      admin: { description: 'Pravo ime, uz dozvolu. U suprotnom delatnost i veličina.' },
    },
    { name: 'industry', type: 'text', localized: true },
    { name: 'problem', type: 'textarea', localized: true, required: true },
    { name: 'whatWeDid', type: 'textarea', localized: true, required: true },
    {
      // Not `numbers`: Payload reserves `<table>_numbers` for hasMany number
      // fields, and an array of that name makes every read of this collection
      // fail. See docs/DECISIONS.md.
      name: 'metrics',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      labels: { singular: 'Broj', plural: 'Brojevi' },
      fields: [
        { name: 'label', type: 'text', localized: true, required: true },
        { name: 'value', type: 'text', localized: true, required: true },
      ],
    },
    { name: 'body', type: 'richText', localized: true },
    seoField(),
    searchFields(),
  ],
};
