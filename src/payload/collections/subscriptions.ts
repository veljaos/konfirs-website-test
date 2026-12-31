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
    {
      name: 'places',
      type: 'number',
      label: 'Broj osoba',
      min: 1,
      defaultValue: 1,
      admin: {
        description:
          'Koliko ljudi koristi ovu pretplatu, zajedno sa onim ko je platio. Upisuje se pri kupovini i važi do kraja plaćenog perioda.',
      },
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

/**
 * Somebody invited into a subscription another person pays for.
 *
 * The one who pays is not here: they are the first person of their own
 * subscription. A removed row stays, so there is an answer to "who had
 * access in March".
 */
export const PlanSeats: CollectionConfig = {
  slug: 'planSeats',
  labels: { singular: 'Osoba u pretplati', plural: 'Osobe u pretplatama' },
  admin: {
    group: 'Prodaja',
    useAsTitle: 'email',
    defaultColumns: ['email', 'subscription', 'status', 'invitedAt'],
    description: 'Koga je pozvao onaj ko plaća pretplatu, i ko je prihvatio.',
  },
  access: { read: adminOnly, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    {
      name: 'subscription',
      type: 'relationship',
      relationTo: 'subscriptions',
      required: true,
      index: true,
    },
    { name: 'email', type: 'email', required: true, index: true },
    { name: 'user', type: 'relationship', relationTo: 'users', index: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'invited',
      options: [
        { label: 'Pozvana', value: 'invited' },
        { label: 'Prihvatila', value: 'accepted' },
        { label: 'Uklonjena', value: 'revoked' },
      ],
    },
    {
      name: 'token',
      type: 'text',
      index: true,
      admin: { hidden: true },
      access: { read: () => false },
    },
    { name: 'invitedAt', type: 'date', admin: { readOnly: true } },
    { name: 'acceptedAt', type: 'date', admin: { readOnly: true } },
  ],
};
