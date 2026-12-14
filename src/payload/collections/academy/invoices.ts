import type { CollectionConfig } from 'payload';
import { adminOnly, editorOrAdmin, noOne, ownedByUser } from '../../access';
import { dayOnlyField } from '../../fields/day';

/**
 * An invoice, in one of the three series the law and the flow need.
 *
 * `KA-P` is the pro forma a buyer pays against, `KA-A` the advance invoice
 * issued when the money arrives, `KA-F` the final one issued on the day of
 * supply. Each series is gapless within its year, because that is what an
 * invoice number is for; a number is never reused and never deleted, and a
 * cancellation is a new document rather than an edit.
 *
 * The PDF is Liro Folio's. What is kept here beside it is the exact JSON it
 * was rendered from, so the same document can be re-rendered years later
 * without depending on today's settings.
 */
export const Invoices: CollectionConfig = {
  slug: 'invoices',
  labels: { singular: 'Faktura', plural: 'Fakture' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'number',
    defaultColumns: ['number', 'series', 'order', 'amountGross', 'issuedOn', 'sentAt'],
    description:
      'Predračuni, avansne i konačne fakture. Numbered here, drawn by Liro Folio, and never edited after they are issued.',
  },
  access: {
    // A buyer reads their own; the pages that show one look it up through
    // server code, which checks the order's owner.
    read: ownedByUser('user'),
    create: noOne,
    update: editorOrAdmin,
    delete: adminOnly,
  },
  indexes: [{ fields: ['series', 'year', 'counter'], unique: true }],
  fields: [
    { name: 'number', type: 'text', required: true, unique: true, index: true },
    {
      name: 'series',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Predračun (KA-P)', value: 'P' },
        { label: 'Avansna faktura (KA-A)', value: 'A' },
        { label: 'Konačna faktura (KA-F)', value: 'F' },
      ],
    },
    { name: 'year', type: 'number', required: true, index: true },
    { name: 'counter', type: 'number', required: true },
    { name: 'order', type: 'relationship', relationTo: 'orders', index: true },
    { name: 'user', type: 'relationship', relationTo: 'users', index: true },
    dayOnlyField({ name: 'issuedOn', required: true }),
    dayOnlyField({ name: 'supplyDate' }),
    {
      name: 'amountNet',
      type: 'number',
      admin: { description: 'In para, as it was computed. The PDF carries the printed strings.' },
    },
    { name: 'amountVat', type: 'number' },
    { name: 'amountGross', type: 'number' },
    { name: 'reference', type: 'text', admin: { description: 'The model 97 reference.' } },
    { name: 'ipsPayload', type: 'textarea', admin: { readOnly: true } },
    {
      name: 'document',
      type: 'textarea',
      admin: {
        readOnly: true,
        description: 'The JSON Liro Folio was given. Kept so the file can be drawn again.',
      },
    },
    { name: 'file', type: 'relationship', relationTo: 'certificateFiles' },
    { name: 'sha256', type: 'text', index: true },
    { name: 'sentAt', type: 'date', admin: { readOnly: true } },
    {
      name: 'sef',
      type: 'group',
      label: 'SEF',
      fields: [
        {
          name: 'required',
          type: 'checkbox',
          defaultValue: false,
          admin: { description: 'The buyer is registered in SEF, so this invoice belongs there.' },
        },
        { name: 'sentAt', type: 'date', admin: { readOnly: true } },
        { name: 'sefId', type: 'text', admin: { readOnly: true } },
        { name: 'note', type: 'textarea' },
      ],
    },
  ],
};
