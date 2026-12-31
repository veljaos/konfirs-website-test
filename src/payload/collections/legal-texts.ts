import type { CollectionConfig } from 'payload';
import { LEGAL_DOCUMENTS } from '@/lib/legal/documents';
import { adminOnly } from '../access';
import { articlesField } from '../fields/articles';
import { placeholderField } from '../fields/common';
import { dayOnlyField } from '../fields/day';
import { legalConfirmed, legalKept, legalShown } from '../hooks/legal-texts';

const GROUP = 'Dokumenta firme';

/**
 * The legal texts of the site, one row for each version.
 *
 * Publishing a row is confirming it. After that the words cannot be changed,
 * because an order and a consent point at the row: a change is a new row
 * with a new day.
 */
export const LegalTexts: CollectionConfig = {
  slug: 'legalTexts',
  labels: { singular: 'Pravni tekst', plural: 'Pravni tekstovi' },
  admin: {
    group: GROUP,
    useAsTitle: 'title',
    defaultColumns: ['title', 'document', '_status', 'validFrom', 'reviewBy', 'placeholderNote'],
    description:
      'Uslovi, politika privatnosti i ostali pravni tekstovi sajta. Svaki red je jedna verzija. Kada je potvrdite, objavite je: tada staje na sajt i više se ne menja. Izmenu pravite tako što otvorite važeću verziju, u meniju izaberete „Dupliraj”, ispravite je i objavite sa danom od kog važi. Dok tekst nije objavljen, ono što od njega zavisi ostaje zatvoreno.',
    livePreview: undefined,
  },
  versions: { drafts: true, maxPerDoc: 50 },
  access: {
    read: adminOnly,
    create: adminOnly,
    update: adminOnly,
    delete: adminOnly,
    readVersions: adminOnly,
  },
  hooks: {
    beforeValidate: [legalConfirmed],
    beforeDelete: [legalKept],
    afterChange: [legalShown],
  },
  fields: [
    {
      name: 'document',
      label: 'Koji je ovo dokument',
      type: 'select',
      required: true,
      index: true,
      options: Object.entries(LEGAL_DOCUMENTS).map(([value, label]) => ({ value, label })),
    },
    { name: 'title', label: 'Naslov', type: 'text', required: true },
    {
      name: 'lead',
      label: 'Ukratko',
      type: 'textarea',
      admin: { description: 'Jedna ili dve rečenice ispod naslova.' },
    },
    articlesField({ names: true }),
    {
      name: 'changes',
      label: 'Šta se promenilo',
      type: 'textarea',
      admin: {
        description: 'Za čitaoca: šta je drugačije nego u prethodnoj verziji. Prazno je kod prve.',
      },
    },
    dayOnlyField({
      name: 'validFrom',
      label: 'Važi od',
      index: true,
      hooks: { beforeDuplicate: [() => null] },
      admin: {
        position: 'sidebar',
        description:
          'Prazno znači od dana kada objavite. Dan koji je pred nama je u redu: tekst se do tada najavljuje, a važi stari.',
      },
    }),
    dayOnlyField({
      name: 'checkedOn',
      label: 'Propisi provereni dana',
      admin: { position: 'sidebar' },
    }),
    placeholderField(),
    {
      name: 'values',
      type: 'json',
      admin: { hidden: true },
      hooks: { beforeDuplicate: [() => null] },
    },
    {
      name: 'print',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: { Field: '@/payload/components/print-text#PrintText' },
      },
    },
  ],
};
