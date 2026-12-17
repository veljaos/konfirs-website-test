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
    group: 'Ljudi',
    useAsTitle: 'where',
    // Depth 1, so the person's own name is there to be shown.
    pagination: { defaultLimit: 50 },
    defaultColumns: ['where', 'byName', 'createdAt'],
    description: 'Ko je promenio koje podešavanje, kada, i šta je tu pisalo pre toga.',
  },
  access: { read: adminOnly, create: noOne, update: noOne, delete: noOne },
  fields: [
    { name: 'where', label: 'Gde', type: 'text', required: true, index: true },
    { name: 'by', label: 'Ko', type: 'relationship', relationTo: 'users' },
    {
      // A change the seed made has no person behind it, and "<nema: Ko>" is
      // not an answer. The name is written down when the change is, so the
      // log still says who did it after that account is gone.
      name: 'byName',
      type: 'text',
      label: 'Promenio',
      admin: { readOnly: true },
    },
    {
      name: 'changes',
      label: 'Izmene',
      type: 'array',
      fields: [
        { name: 'field', label: 'Polje', type: 'text', required: true },
        { name: 'before', label: 'Pre', type: 'textarea' },
        { name: 'after', label: 'Posle', type: 'textarea' },
      ],
    },
  ],
};
