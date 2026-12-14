import type { CollectionConfig } from 'payload';
import { adminOnly, noOne } from '../access';

/**
 * The history of the settings.
 *
 * Nobody writes it by hand and nobody edits it: the hook on each global and
 * on the bank accounts writes a row when something changes, and that row
 * stays as it was written. It is read when a question starts with "since
 * when".
 */
export const SettingsChanges: CollectionConfig = {
  slug: 'settingsChanges',
  labels: { singular: 'Izmena podešavanja', plural: 'Izmene podešavanja' },
  admin: {
    group: 'People',
    useAsTitle: 'where',
    defaultColumns: ['where', 'by', 'createdAt'],
    description: 'Ko je promenio koje podešavanje, kada, i šta je tu pisalo pre toga.',
  },
  access: { read: adminOnly, create: noOne, update: noOne, delete: noOne },
  fields: [
    { name: 'where', type: 'text', required: true, index: true },
    { name: 'by', type: 'relationship', relationTo: 'users' },
    {
      name: 'changes',
      type: 'array',
      fields: [
        { name: 'field', type: 'text', required: true },
        { name: 'before', type: 'textarea' },
        { name: 'after', type: 'textarea' },
      ],
    },
  ],
};
