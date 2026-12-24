import type { CollectionConfig } from 'payload';
import { anyone, editorOrAdmin } from '../access';
import { siteField } from '../fields/common';

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: { singular: 'Preusmerenje', plural: 'Preusmerenja' },
  admin: {
    group: 'Podešavanja',
    useAsTitle: 'from',
    defaultColumns: ['from', 'to', 'site', 'source', 'permanent'],
    description:
      'Stare adrese koje moraju da nastave da rade. Kada objavljenoj strani ili tekstu promenite adresu, red se ovde upisuje sam.',
  },
  access: { read: anyone, create: editorOrAdmin, update: editorOrAdmin, delete: editorOrAdmin },
  fields: [
    siteField(),
    {
      name: 'from',
      type: 'text',
      required: true,
      index: true,
      admin: { description: 'Stara putanja, počinje kosom crtom.' },
    },
    { name: 'to', type: 'text', required: true, index: true },
    {
      name: 'permanent',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Trajno: pretraživač staru adresu zamenjuje novom.' },
    },
    {
      name: 'source',
      type: 'select',
      label: 'Kako je nastalo',
      defaultValue: 'typed',
      options: [
        { label: 'Upisano ručno', value: 'typed' },
        { label: 'Promenjena je adresa strane', value: 'moved' },
      ],
      admin: { readOnly: true, position: 'sidebar' },
    },
  ],
};
