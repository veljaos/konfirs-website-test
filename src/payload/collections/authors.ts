import type { CollectionConfig } from 'payload';
import { anyone, editorOrAdmin } from '../access';
import { adminFieldOnly } from '../access';
import { slugField } from '../fields/common';

const year = (value: unknown): true | string =>
  value === null || value === undefined || /^(19|20)\d\d$/.test(String(value))
    ? true
    : 'Godina ima četiri cifre.';

/**
 * Real people, with their licence and one human sentence. Rule 5 of the
 * acceptance list: every expert article shows who wrote it and what they are
 * licensed to do.
 */
export const Authors: CollectionConfig = {
  slug: 'authors',
  labels: { singular: 'Autor', plural: 'Autori' },
  admin: { group: 'Ljudi', useAsTitle: 'name', defaultColumns: ['name', 'title'] },
  access: { read: anyone, create: editorOrAdmin, update: editorOrAdmin, delete: editorOrAdmin },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    {
      name: 'title',
      type: 'text',
      localized: true,
      admin: { description: 'Čime se bavi. „Vlasnik i ovlašćeni računovođa”.' },
    },
    {
      name: 'answerTitle',
      type: 'text',
      localized: true,
      admin: {
        description:
          'Zvanje kojim ova osoba potpisuje odgovor, kada nije isto kao ono iznad. Stručan tekst potpisuje ovlašćeni računovođa, a odgovor na poslovno pitanje konsultant. Ispod odgovora se ne štampa ništa iz licenci.',
      },
    },
    {
      name: 'licenses',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
      },
      label: 'Članstva i licence',
      labels: { singular: 'Članstvo ili licenca', plural: 'Članstva i licence' },
      fields: [
        { name: 'name', type: 'text', required: true, localized: true },
        { name: 'number', type: 'text' },
        { name: 'issuer', type: 'text' },
      ],
    },
    {
      name: 'qualifications',
      type: 'array',
      label: 'Zvanja i stručni ispiti',
      labels: { singular: 'Zvanje ili ispit', plural: 'Zvanja i stručni ispiti' },
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
        description: 'Stoji na strani autora, a ne na strani O nama.',
      },
      fields: [
        { name: 'name', type: 'text', label: 'Naziv', required: true, localized: true },
        { name: 'issuer', type: 'text', label: 'Ko ga je izdao', localized: true },
        { name: 'year', type: 'number', label: 'Godina', validate: year },
      ],
    },
    {
      name: 'bio',
      type: 'textarea',
      localized: true,
      admin: {
        description:
          'Nekoliko rečenica. Isti tekst stoji na strani O nama, na strani autora i ispod stručnog teksta.',
      },
    },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'linkedin', type: 'text' },
    {
      name: 'email',
      type: 'email',
      access: { read: adminFieldOnly },
      admin: { description: 'Nikada se ne prikazuje na sajtu.' },
    },
  ],
};
