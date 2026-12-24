import type { CollectionConfig } from 'payload';
import { adminOnly, ownedByUser } from '../access';

/**
 * A subscription is switched on by hand, after the payment is seen on the
 * account. Card payments are not in v1; the flow does not assume them.
 */
export const Subscriptions: CollectionConfig = {
  slug: 'subscriptions',
  labels: { singular: 'Pretplata', plural: 'Pretplate' },
  admin: {
    group: 'Prodaja',
    useAsTitle: 'id',
    defaultColumns: ['user', 'plan', 'status', 'validUntil'],
  },
  access: { read: ownedByUser('user'), create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'plan', type: 'relationship', relationTo: 'plans', required: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      options: [
        { label: 'Čeka uplatu', value: 'pending' },
        { label: 'Aktivna', value: 'active' },
        { label: 'Istekla', value: 'expired' },
        { label: 'Otkazano', value: 'cancelled' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'validFrom',
          type: 'date',
          admin: {
            width: '50%',
            date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy.' },
          },
        },
        {
          name: 'validUntil',
          type: 'date',
          admin: {
            width: '50%',
            date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy.' },
          },
        },
      ],
    },
    { name: 'order', type: 'relationship', relationTo: 'orders' },
    {
      name: 'activatedBy',
      type: 'relationship',
      relationTo: 'users',
      admin: { description: 'Ko ju je uključio, a time i ko je video uplatu.' },
    },
    { name: 'notes', type: 'textarea' },
  ],
};
