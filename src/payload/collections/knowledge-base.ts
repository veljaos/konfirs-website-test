import type { CollectionConfig } from 'payload';
import { anyone, editorForTheirSites } from '../access';
import {
  accessField,
  placeholderField,
  siteField,
  slugField,
  validityFields,
} from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';
import { searchFields } from '../fields/search';

/**
 * The paid archive: ministry opinions, rulings, the practice behind them.
 * The summary is public and indexed, because that is what a search engine and
 * a prospective subscriber should see. The body is for subscribers, and the
 * page, the search results and the download route all ask lib/access.
 */
export const KnowledgeBase: CollectionConfig = {
  slug: 'knowledgeBase',
  labels: { singular: 'Zapis u bazi znanja', plural: 'Baza znanja' },
  admin: {
    group: 'Sadržaj',
    useAsTitle: 'title',
    defaultColumns: ['title', 'source', 'date', 'access', 'site'],
  },
  versions: { drafts: true },
  access: {
    read: anyone,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  hooks: {
    beforeValidate: [uniqueSlugPerSiteAndLocale('knowledgeBase')],
    afterChange: [indexOnChange],
    afterDelete: [dropFromIndex],
  },
  fields: [
    siteField(),
    { name: 'title', type: 'text', localized: true, required: true },
    slugField(),
    placeholderField(),
    {
      name: 'source',
      type: 'text',
      localized: true,
      required: true,
      admin: {
        description: 'Odakle potiče. „Mišljenje Ministarstva finansija br. 011-00-123/2027-04”.',
      },
    },
    {
      name: 'date',
      type: 'date',
      required: true,
      admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy.' } },
    },
    {
      name: 'summary',
      type: 'textarea',
      localized: true,
      required: true,
      admin: {
        description: 'Javno. Kaže o čemu je mišljenje i koga dodiruje, bez odgovora.',
      },
    },
    {
      name: 'body',
      type: 'richText',
      localized: true,
      admin: {
        description: 'Za pretplatnike. Tekst, kako se primenjuje i šta menja u praksi.',
      },
    },
    accessField('subscription'),
    validityFields(),
    {
      name: 'topics',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
      },
      fields: [{ name: 'topic', type: 'text', localized: true, required: true }],
    },
    { name: 'file', type: 'upload', relationTo: 'documents' },
    searchFields(),
  ],
};
