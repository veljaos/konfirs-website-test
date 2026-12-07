import type { CollectionConfig } from 'payload';
import { anyone, editorOrAdmin } from '../access';
import { siteField } from '../fields/common';

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  admin: {
    group: 'Settings',
    useAsTitle: 'from',
    defaultColumns: ['from', 'to', 'permanent', 'site'],
    description: 'Old addresses that must keep working.',
  },
  access: { read: anyone, create: editorOrAdmin, update: editorOrAdmin, delete: editorOrAdmin },
  fields: [
    siteField(),
    {
      name: 'from',
      type: 'text',
      required: true,
      index: true,
      admin: { description: 'The old path, starting with a slash.' },
    },
    { name: 'to', type: 'text', required: true },
    { name: 'permanent', type: 'checkbox', defaultValue: true },
  ],
};
