import type { CollectionConfig } from 'payload';
import { anyone, editorOrAdmin } from '../access';
import { siteField } from '../fields/common';

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: { singular: 'Preusmerenje', plural: 'Preusmerenja' },
  admin: {
    group: 'Podešavanja',
    useAsTitle: 'from',
    defaultColumns: ['from', 'to', 'permanent', 'site'],
    description: 'Stare adrese koje moraju da nastave da rade.',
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
    { name: 'to', type: 'text', required: true },
    { name: 'permanent', type: 'checkbox', defaultValue: true },
  ],
};
