import type { CollectionConfig } from 'payload';
import { BLOCK_KINDS, FIELD_KINDS } from '@/lib/documents/envelope';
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
 * Forms and templates a visitor downloads.
 *
 * A row is one of two things. Either it carries an uploaded file, which goes
 * through /api/download/[id]; or it is generated, and then it carries the
 * document engine's type key, the fields the visitor fills in and the body
 * of the document, and goes through /api/dokumenti/[id]. Either way
 * lib/access is asked first and the download is recorded, so the count on
 * the page is a fact rather than an estimate.
 *
 * The type key belongs to the engine's catalogue and is never invented here:
 * `pnpm folio:types` prints it, or `GET /v1/types` on the running service.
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
      type: 'collapsible',
      label: 'Generated document',
      admin: {
        initCollapsed: true,
        description:
          'Fill this in and the page shows a form instead of a download button: the visitor ' +
          'answers, the engine draws the PDF, and nothing is stored. Leave it empty and the ' +
          'uploaded file is served as before.',
      },
      fields: [
        {
          name: 'engineType',
          type: 'text',
          admin: {
            description:
              "The document engine's type key, such as act.decision or contract.standard. " +
              'Copy it from the catalogue (pnpm folio:types); a key the engine does not know ' +
              'is refused when the document is drawn.',
          },
        },
        {
          name: 'engineNumber',
          type: 'text',
          admin: {
            description: 'The number printed in the footer, such as OD-2027-0001.',
          },
        },
        {
          name: 'engineLetterhead',
          type: 'checkbox',
          defaultValue: true,
          label: 'Open with the letterhead and the number',
          admin: {
            description:
              'An act, a decision and a letter carry both. A contract carries neither: it ' +
              'names itself in the footer and its parties in its own blocks, and the engine ' +
              'refuses a block the family does not take.',
          },
        },
        {
          name: 'engineFields',
          type: 'array',
          label: 'Fields the visitor fills in',
          admin: {
            description:
              'Each one becomes a field on the page. Use its name in the body as {{name}}.',
          },
          fields: [
            {
              name: 'name',
              type: 'text',
              required: true,
              admin: { description: 'Letters, digits and dashes. This is what {{name}} matches.' },
            },
            { name: 'label', type: 'text', localized: true, required: true },
            {
              name: 'kind',
              type: 'select',
              required: true,
              defaultValue: 'text',
              options: FIELD_KINDS.map((kind) => ({ label: kind, value: kind })),
            },
            { name: 'required', type: 'checkbox', defaultValue: true },
            { name: 'hint', type: 'text', localized: true },
          ],
        },
        {
          name: 'engineBody',
          type: 'array',
          label: 'The document itself',
          admin: {
            description:
              'One block per line of the document, in order. The text may carry {{name}} for ' +
              'any field above.',
          },
          fields: [
            {
              name: 'kind',
              type: 'select',
              required: true,
              defaultValue: 'text',
              options: BLOCK_KINDS.map((kind) => ({ label: kind, value: kind })),
            },
            { name: 'text', type: 'textarea', localized: true, required: true },
            {
              name: 'role',
              type: 'text',
              localized: true,
              admin: {
                description: 'For a signature block: who signs, such as Direktor.',
                condition: (_data, siblings: Record<string, unknown>) =>
                  siblings.kind === 'signature',
              },
            },
          ],
        },
      ],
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
