import type { CollectionConfig } from 'payload';
import { adminOnly, anyone } from '../access';
import { slugField } from '../fields/common';

export const Plans: CollectionConfig = {
  slug: 'plans',
  admin: {
    group: 'Commerce',
    useAsTitle: 'name',
    defaultColumns: ['name', 'price', 'period', 'active'],
  },
  access: { read: anyone, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'name', type: 'text', localized: true, required: true },
    slugField('name'),
    {
      type: 'row',
      fields: [
        {
          name: 'price',
          type: 'number',
          required: true,
          admin: { width: '50%', description: 'In dinars, without VAT.' },
        },
        {
          name: 'period',
          type: 'select',
          required: true,
          defaultValue: 'month',
          options: [
            { label: 'A month', value: 'month' },
            { label: 'A year', value: 'year' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    { name: 'description', type: 'textarea', localized: true, required: true },
    {
      name: 'features',
      type: 'array',
      labels: { singular: 'What it includes', plural: 'What it includes' },
      fields: [{ name: 'item', type: 'text', localized: true, required: true }],
    },
    {
      type: 'row',
      fields: [
        { name: 'active', type: 'checkbox', defaultValue: true, admin: { width: '33%' } },
        { name: 'mostChosen', type: 'checkbox', defaultValue: false, admin: { width: '33%' } },
        {
          name: 'comingLater',
          type: 'checkbox',
          defaultValue: false,
          label: 'Announced, not yet on sale',
          admin: { width: '33%' },
        },
      ],
    },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
};
