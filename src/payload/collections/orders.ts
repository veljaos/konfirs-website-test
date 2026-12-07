import type { CollectionConfig } from 'payload';
import { adminOnly, ownedByUser } from '../access';
import { proformaNumber } from '../hooks/proforma-number';

/**
 * An order carries the pro forma invoice. The number is sequential within a
 * year (`PF-2027-0001`), generated in a hook so two orders cannot share one;
 * the PDF and the IPS QR string are produced by a job.
 *
 * An individual buyer needs a fiscal receipt. The fields that record it are
 * here and the admin shows a reminder; wiring the fiscal service itself is
 * out of scope for v1 and nothing here blocks adding it.
 */
export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    group: 'Commerce',
    useAsTitle: 'proformaNumber',
    defaultColumns: ['proformaNumber', 'user', 'amount', 'status', 'createdAt'],
  },
  access: { read: ownedByUser('user'), create: adminOnly, update: adminOnly, delete: adminOnly },
  hooks: { beforeChange: [proformaNumber] },
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'plan', type: 'relationship', relationTo: 'plans', required: true },
    {
      type: 'row',
      fields: [
        { name: 'amount', type: 'number', required: true, admin: { width: '50%' } },
        {
          name: 'currency',
          type: 'text',
          required: true,
          defaultValue: 'RSD',
          admin: { width: '50%', readOnly: true },
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'issued',
      index: true,
      options: [
        { label: 'Issued', value: 'issued' },
        { label: 'Paid', value: 'paid' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
    },
    {
      name: 'proformaNumber',
      type: 'text',
      unique: true,
      index: true,
      admin: { readOnly: true, description: 'PF-{year}-{0001}. Generated, never typed.' },
    },
    { name: 'proformaPdf', type: 'upload', relationTo: 'documents', admin: { readOnly: true } },
    {
      name: 'ipsQr',
      type: 'text',
      admin: { readOnly: true, description: 'The NBS IPS QR payload, as a string.' },
    },
    {
      name: 'validUntil',
      type: 'date',
      admin: { description: 'Eight days from issue, by default.' },
    },
    { name: 'paidAt', type: 'date' },
    { name: 'paymentReference', type: 'text' },
    {
      type: 'collapsible',
      label: 'Fiscal receipt',
      admin: {
        description: 'Individuals need one by law. v1 records it; it does not issue it.',
      },
      fields: [
        { name: 'requiresFiscalReceipt', type: 'checkbox', defaultValue: false },
        { name: 'fiscalReceiptRef', type: 'text' },
      ],
    },
    {
      name: 'buyer',
      type: 'group',
      label: 'Buyer as printed on the pro forma',
      fields: [
        { name: 'name', type: 'text' },
        { name: 'address', type: 'text' },
        { name: 'city', type: 'text' },
        { name: 'pib', type: 'text' },
        { name: 'mb', type: 'text', label: 'Matični broj' },
      ],
    },
  ],
};
