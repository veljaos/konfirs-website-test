import type { CollectionConfig } from 'payload';
import { editorForTheirSites, publishedOrStaff } from '../access';
import { placeholderField, seoField, siteField, slugField } from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate';
import { searchFields } from '../fields/search';

export const Services: CollectionConfig = {
  slug: 'services',
  labels: { singular: 'Usluga', plural: 'Usluge' },
  admin: { group: 'Sadržaj', useAsTitle: 'name', defaultColumns: ['name', 'site', '_status'] },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  hooks: {
    beforeValidate: [uniqueSlugPerSiteAndLocale('services')],
    afterChange: [revalidateAfterChange('services'), indexOnChange],
    afterDelete: [revalidateAfterDelete('services'), dropFromIndex],
  },
  fields: [
    siteField(),
    { name: 'name', type: 'text', localized: true, required: true },
    slugField('name'),
    placeholderField(),
    { name: 'summary', type: 'textarea', localized: true, required: true },
    { name: 'body', type: 'richText', localized: true },
    {
      name: 'pricing',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#PriceRow' },
      },
      labels: { singular: 'Paket', plural: 'Paketi' },
      fields: [
        { name: 'name', type: 'text', localized: true, required: true },
        {
          type: 'row',
          fields: [
            {
              name: 'price',
              type: 'text',
              localized: true,
              required: true,
              admin: { width: '50%' },
            },
            { name: 'period', type: 'text', localized: true, admin: { width: '50%' } },
          ],
        },
        {
          name: 'includes',
          type: 'array',
          admin: {
            components: { RowLabel: '@/payload/components/row-label#TextRow' },
          },
          fields: [{ name: 'item', type: 'text', localized: true, required: true }],
        },
        {
          name: 'excludes',
          type: 'array',
          admin: {
            components: { RowLabel: '@/payload/components/row-label#TextRow' },
          },
          fields: [{ name: 'item', type: 'text', localized: true, required: true }],
        },
        { name: 'highlighted', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      name: 'process',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      labels: { singular: 'Korak', plural: 'Koraci' },
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true, required: true },
      ],
    },
    {
      name: 'faq',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#QuestionRow' },
      },
      fields: [
        { name: 'question', type: 'text', localized: true, required: true },
        { name: 'answer', type: 'textarea', localized: true, required: true },
      ],
    },
    { name: 'proof', type: 'relationship', relationTo: 'testimonials', hasMany: true },
    seoField(),
    searchFields(),
  ],
};
