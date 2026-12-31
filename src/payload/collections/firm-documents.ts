import type { CollectionConfig } from 'payload';
import { FIRM_DOCUMENTS } from '@/lib/legal/documents';
import { adminOnly } from '../access';
import { articlesField } from '../fields/articles';
import { placeholderField } from '../fields/common';
import { dayOnlyField } from '../fields/day';

/** What Konfirs signs with others or keeps for itself. Never on the site. */
export const FirmDocuments: CollectionConfig = {
  slug: 'firmDocuments',
  labels: { singular: 'Dokument firme', plural: 'Dokumenta firme' },
  admin: {
    group: 'Dokumenta firme',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'party', 'state', 'reviewBy'],
    description:
      'Ugovori, saglasnosti i evidencije koje firma potpisuje ili čuva. Vide ih samo administratori. Za novog klijenta otvorite obrazac, u meniju izaberite „Dupliraj”, upišite podatke i odštampajte. Popunjeni dokument se nikada ne stavlja u repozitorijum sajta.',
  },
  versions: { drafts: false, maxPerDoc: 50 },
  access: {
    read: adminOnly,
    create: adminOnly,
    update: adminOnly,
    delete: adminOnly,
    readVersions: adminOnly,
  },
  fields: [
    {
      name: 'kind',
      label: 'Vrsta',
      type: 'select',
      required: true,
      index: true,
      options: Object.entries(FIRM_DOCUMENTS).map(([value, label]) => ({ value, label })),
    },
    { name: 'title', label: 'Naslov', type: 'text', required: true },
    {
      name: 'party',
      label: 'Sa kim',
      type: 'text',
      admin: {
        description: 'Klijent, saradnik ili obrađivač. Prazno je kod obrasca i evidencije.',
      },
    },
    {
      name: 'lead',
      label: 'Uvod',
      type: 'textarea',
      admin: { description: 'Strane ugovora, ili čemu dokument služi.' },
    },
    articlesField({ names: false }),
    {
      name: 'signatures',
      label: 'Potpisi',
      type: 'textarea',
      admin: {
        description: 'Po jedan potpisnik u redu, na primer: Za Konfirs. Prazno kod evidencija.',
      },
    },
    {
      name: 'state',
      label: 'Stanje',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      index: true,
      hooks: { beforeDuplicate: [() => 'draft'] },
      options: [
        { label: 'Nacrt', value: 'draft' },
        { label: 'Potvrđen', value: 'confirmed' },
        { label: 'Potpisan', value: 'signed' },
        { label: 'Više ne važi', value: 'ended' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Nadzirani ispit se otvara tek kada je procena uticaja potvrđena.',
      },
    },
    dayOnlyField({ name: 'validFrom', label: 'Važi od', admin: { position: 'sidebar' } }),
    dayOnlyField({
      name: 'checkedOn',
      label: 'Propisi provereni dana',
      admin: { position: 'sidebar' },
    }),
    placeholderField(),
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
