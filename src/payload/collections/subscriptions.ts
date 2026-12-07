import type { CollectionConfig } from 'payload';
import { adminOnly, ownedByUser } from '../access';

/**
 * A subscription is switched on by hand, after the payment is seen on the
 * account. Card payments are not in v1; the flow does not assume them.
 */
export const Subscriptions: CollectionConfig = {
  slug: 'subscriptions',
  admin: {
    group: 'Commerce',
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
        { label: 'Waiting for payment', value: 'pending' },
        { label: 'Active', value: 'active' },
        { label: 'Expired', value: 'expired' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'validFrom',
          type: 'date',
          admin: { width: '50%', date: { pickerAppearance: 'dayOnly' } },
        },
        {
          name: 'validUntil',
          type: 'date',
          admin: { width: '50%', date: { pickerAppearance: 'dayOnly' } },
        },
      ],
    },
    { name: 'order', type: 'relationship', relationTo: 'orders' },
    {
      name: 'activatedBy',
      type: 'relationship',
      relationTo: 'users',
      admin: { description: 'Who switched it on, and therefore who saw the payment.' },
    },
    { name: 'notes', type: 'textarea' },
  ],
};
