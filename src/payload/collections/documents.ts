import type { CollectionConfig } from 'payload';
import { UPLOAD_MIME_TYPES } from '@/lib/forms/kinds';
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
import { GENERATED_DIR } from '../upload-dirs';

/**
 * Forms and templates a visitor downloads. The file itself goes through
 * /api/download/[id], which asks lib/access first and records the download,
 * so the count on the page is a fact rather than an estimate.
 */
export const Documents: CollectionConfig = {
  slug: 'documents',
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'access', 'site', 'downloadCount'],
  },
  access: {
    // The row is public so a locked document can still be listed with its
    // description; the file behind it is not.
    read: anyone,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  upload: {
    staticDir: GENERATED_DIR,
    mimeTypes: [
      ...UPLOAD_MIME_TYPES,
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
  },
  hooks: {
    beforeValidate: [uniqueSlugPerSiteAndLocale('documents')],
    afterChange: [indexOnChange],
    afterDelete: [dropFromIndex],
  },
  fields: [
    siteField(),
    { name: 'title', type: 'text', localized: true, required: true },
    slugField(),
    placeholderField(),
    { name: 'description', type: 'textarea', localized: true, required: true },
    {
      name: 'category',
      type: 'text',
      localized: true,
      index: true,
      admin: { description: 'Groups documents on the list page. "Obrasci", "Ugovori", "Odluke".' },
    },
    accessField('public'),
    validityFields(),
    {
      name: 'tags',
      type: 'array',
      fields: [{ name: 'tag', type: 'text', localized: true, required: true }],
    },
    {
      name: 'downloadCount',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Counted from the download events, not typed in.',
      },
    },
  ],
};
