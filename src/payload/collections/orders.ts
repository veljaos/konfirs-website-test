import type { CollectionConfig } from 'payload';
import { adminOnly, ownedByUser } from '../access';
import { proformaNumber } from '../hooks/proforma-number';
import { courseOrderPaid } from '../hooks/course-order-paid';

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
  hooks: { beforeChange: [proformaNumber], afterChange: [courseOrderPaid] },
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    {
      // An order is either a subscription or a training. The two share the
      // pro forma, the reference and the IPS code; they differ only in what
      // is being bought, so they are one collection with a kind rather than
      // two collections with the same twelve fields.
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'subscription',
      index: true,
      options: [
        { label: 'Subscription', value: 'subscription' },
        { label: 'Training (Akademija)', value: 'course' },
      ],
    },
    {
      name: 'plan',
      type: 'relationship',
      relationTo: 'plans',
      admin: { condition: (data) => data?.kind !== 'course' },
    },
    {
      name: 'course',
      type: 'relationship',
      relationTo: 'courses',
      index: true,
      admin: { condition: (data) => data?.kind === 'course' },
    },
    {
      name: 'seats',
      type: 'number',
      min: 1,
      defaultValue: 1,
      admin: {
        condition: (data) => data?.kind === 'course',
        description:
          'How many places were bought. One seat row is created for each when the order is marked paid.',
      },
    },
    {
      name: 'seatsCreated',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        readOnly: true,
        condition: (data) => data?.kind === 'course',
        description: 'On once the seats exist, so marking an order paid twice cannot double them.',
      },
    },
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
      // The final invoice goes through SEF from Konfirs's own accounting.
      // The site does not issue it; it records which one covered this order.
      name: 'invoiceNumber',
      type: 'text',
      admin: { description: 'The number of the invoice issued through SEF for this order.' },
    },
    {
      type: 'collapsible',
      label: 'Card payment',
      admin: {
        initCollapsed: true,
        description:
          'Filled in by the payment provider. Empty on an order paid by transfer, which is every order while no provider is configured.',
      },
      fields: [
        {
          name: 'method',
          type: 'select',
          defaultValue: 'transfer',
          options: [
            { label: 'Bank transfer (IPS QR)', value: 'transfer' },
            { label: 'Card', value: 'card' },
          ],
        },
        { name: 'provider', type: 'text', admin: { readOnly: true } },
        {
          name: 'providerRef',
          type: 'text',
          index: true,
          admin: { readOnly: true, description: 'The provider\u2019s own id for this payment.' },
        },
        {
          name: 'paymentStatus',
          type: 'select',
          defaultValue: 'none',
          options: [
            { label: 'Not started', value: 'none' },
            { label: 'Waiting for the card holder', value: 'pending' },
            { label: 'Authorised', value: 'authorised' },
            { label: 'Captured', value: 'captured' },
            { label: 'Refused', value: 'refused' },
            { label: 'Cancelled by the holder', value: 'cancelled' },
            { label: 'Refunded', value: 'refunded' },
          ],
          admin: { readOnly: true },
        },
        { name: 'refundedAt', type: 'date', admin: { readOnly: true } },
        { name: 'refundedAmount', type: 'number', admin: { readOnly: true } },
        {
          name: 'providerEvents',
          type: 'json',
          admin: {
            readOnly: true,
            description: 'Every callback, kept so a repeated one can be recognised and ignored.',
          },
        },
        {
          name: 'refundAction',
          type: 'ui',
          admin: {
            components: { Field: '@/payload/components/order-actions#OrderActions' },
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Fiscal receipt',
      admin: {
        description: 'Individuals need one by law. v1 records it; it does not issue it.',
      },
      fields: [
        { name: 'requiresFiscalReceipt', type: 'checkbox', defaultValue: false },
        { name: 'fiscalReceiptRef', type: 'text' },
        {
          name: 'fiscalReceiptFile',
          type: 'upload',
          relationTo: 'privateUploads',
          admin: { description: 'Attach the receipt here and it is e-mailed to the buyer.' },
        },
        { name: 'fiscalReceiptSentAt', type: 'date', admin: { readOnly: true } },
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
