import type { CollectionConfig } from 'payload';
import { editorForTheirSites, publishedOrStaff } from '../access';
import { placeholderField, seoField, siteField, slugField } from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';

export const CaseStudies: CollectionConfig = {
  slug: 'caseStudies',
  labels: { singular: 'Case study', plural: 'Case studies' },
  admin: {
    group: 'Content',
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
    beforeValidate: [uniqueSlugPerSiteAndLocale('caseStudies')],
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
      admin: { description: 'The real name, with permission. Otherwise the trade and the size.' },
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
      labels: { singular: 'Number', plural: 'Numbers' },
      fields: [
        { name: 'label', type: 'text', localized: true, required: true },
        { name: 'value', type: 'text', localized: true, required: true },
      ],
    },
    { name: 'body', type: 'richText', localized: true },
    seoField(),
  ],
};
