import type { CollectionConfig } from 'payload';
import { adminOnly, anyone } from '../access';
import { slugField } from '../fields/common';

export const Plans: CollectionConfig = {
  slug: 'plans',
  labels: { singular: 'Paket', plural: 'Paketi' },
  admin: {
    group: 'Prodaja',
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
          admin: { width: '50%', description: 'U dinarima, bez PDV-a.' },
        },
        {
          name: 'period',
          type: 'select',
          required: true,
          defaultValue: 'month',
          options: [
            { label: 'Mesečno', value: 'month' },
            { label: 'Godišnje', value: 'year' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    { name: 'description', type: 'textarea', localized: true, required: true },
    {
      name: 'features',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
      },
      labels: { singular: 'Šta je uključeno', plural: 'Šta je uključeno' },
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
          label: 'Najavljeno, još se ne prodaje',
          admin: { width: '33%' },
        },
      ],
    },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
};
