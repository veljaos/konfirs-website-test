import type { CollectionConfig } from 'payload';
import { editorForTheirSites, publishedOrStaff } from '../access';
import { placeholderField, seoField, siteField, slugField } from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';
import { dayOnlyField } from '../fields/day';
import { logRowChanges } from '../hooks/settings-log';
import { searchFields } from '../fields/search';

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
  labels: { singular: 'Šifarnik', plural: 'Šifarnici' },
  admin: {
    group: 'Sadržaj',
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
    afterChange: [indexOnChange, logRowChanges('codeLists')],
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
      admin: { description: 'Jedna ili dve rečenice: čemu spisak služi i kada se koristi.' },
    },
    {
      name: 'authority',
      type: 'text',
      admin: {
        description: 'Ko ga objavljuje, na primer Narodna banka Srbije, Poreska uprava, RGZ.',
      },
    },
    {
      name: 'authorityUrl',
      type: 'text',
      admin: { description: 'Strana kod organa sa koje je preuzet.' },
    },
    dayOnlyField({
      name: 'validFrom',
      admin: { description: 'Dan od kog ova verzija važi.' },
    }),
    {
      name: 'data',
      type: 'textarea',
      required: true,
      admin: {
        rows: 20,
        description:
          'Nalepite spisak. Prvi red su nazivi kolona. Između kolona tabulator, tačka i zarez, zarez ili uspravna crta, kako ste već nalepili. Red koji počinje sa # je napomena, a ne stavka.',
      },
    },
    {
      name: 'note',
      type: 'textarea',
      localized: true,
      admin: { description: 'Sve što čitalac mora da zna pre nego što ga upotrebi.' },
    },
    seoField(),
    searchFields(),
  ],
};
