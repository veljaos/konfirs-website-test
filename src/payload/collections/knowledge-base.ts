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

/**
 * The paid archive: ministry opinions, rulings, the practice behind them.
 * The summary is public and indexed, because that is what a search engine and
 * a prospective subscriber should see. The body is for subscribers, and the
 * page, the search results and the download route all ask lib/access.
 */
export const KnowledgeBase: CollectionConfig = {
  slug: 'knowledgeBase',
  labels: { singular: 'Knowledge base entry', plural: 'Knowledge base' },
  admin: {
    group: 'Content',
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
        description:
          'Where it comes from. "Mišljenje Ministarstva finansija br. 011-00-123/2027-04".',
      },
    },
    {
      name: 'date',
      type: 'date',
      required: true,
      admin: { date: { pickerAppearance: 'dayOnly' } },
    },
    {
      name: 'summary',
      type: 'textarea',
      localized: true,
      required: true,
      admin: {
        description:
          'Public. Says what the opinion is about and whom it touches, without the answer.',
      },
    },
    {
      name: 'body',
      type: 'richText',
      localized: true,
      admin: {
        description: 'For subscribers. The text, how it applies, and what it changes in practice.',
      },
    },
    accessField('subscription'),
    validityFields(),
    {
      name: 'topics',
      type: 'array',
      fields: [{ name: 'topic', type: 'text', localized: true, required: true }],
    },
    { name: 'file', type: 'upload', relationTo: 'documents' },
  ],
};
