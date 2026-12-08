import type { CollectionConfig } from 'payload';
import { editorForTheirSites, publishedOrStaff } from '../access';
import { placeholderField, seoField, siteField, slugField } from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';

/**
 * A code list: payment codes, municipality codes, the activity
 * classification, anything with a code in one column and a meaning in the
 * next.
 *
 * The rows are one text field rather than an array of rows, and that is a
 * decision rather than a shortcut. These lists are hundreds of rows long and
 * they arrive as a file from the authority that publishes them or as a
 * sheet in Excel. Pasting is the whole job; entering six hundred rows by
 * hand in the admin is not a job anybody does twice. The first line names
 * the columns, the separator is worked out from it, and a line starting
 * with `#` is a note rather than a row.
 *
 * `authority` is not decoration either. A code list that does not say who
 * published it and when it took effect is a list nobody can rely on, and
 * these are used to fill in filings.
 */
export const CodeLists: CollectionConfig = {
  slug: 'code-lists',
  labels: { singular: 'Code list', plural: 'Code lists' },
  admin: {
    group: 'Content',
    useAsTitle: 'name',
    defaultColumns: ['name', 'authority', 'validFrom', '_status'],
  },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  hooks: {
    beforeValidate: [uniqueSlugPerSiteAndLocale('code-lists')],
    afterChange: [indexOnChange],
    afterDelete: [dropFromIndex],
  },
  fields: [
    siteField({ defaultValue: 'www' }),
    { name: 'name', type: 'text', localized: true, required: true },
    slugField('name'),
    placeholderField(),
    {
      name: 'intro',
      type: 'textarea',
      localized: true,
      admin: { description: 'One or two sentences: what this list is for and when it is used.' },
    },
    {
      name: 'authority',
      type: 'text',
      admin: {
        description: 'Who publishes it, e.g. Narodna banka Srbije, Poreska uprava, RGZ.',
      },
    },
    {
      name: 'authorityUrl',
      type: 'text',
      admin: { description: 'The page at the authority this was taken from.' },
    },
    {
      name: 'validFrom',
      type: 'date',
      admin: {
        date: { pickerAppearance: 'dayOnly' },
        description: 'The day this version took effect.',
      },
    },
    {
      name: 'data',
      type: 'textarea',
      required: true,
      admin: {
        rows: 20,
        description:
          'Paste the list. First line: the column names. Tab, semicolon, comma or pipe between columns, whichever you pasted. A line starting with # is a note, not a row.',
      },
    },
    {
      name: 'note',
      type: 'textarea',
      localized: true,
      admin: { description: 'Anything a reader has to know before using it.' },
    },
    seoField(),
  ],
};
