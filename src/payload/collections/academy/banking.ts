import type { CollectionConfig } from 'payload';
import { adminOnly, editorOrAdmin, noOne } from '../../access';
import { logRowChanges } from '../../hooks/settings-log';
import { dayOnlyField } from '../../fields/day';

/**
 * The accounts Konfirs is paid into.
 *
 * It is a collection rather than one field because an account changes: a
 * bank is left, a second one is opened for the Akademija, and a document
 * issued last year must keep printing the account it was issued with. Each
 * row says when it came into use, and an invoice takes the account that was
 * in use on the day it was issued.
 */
export const BankAccounts: CollectionConfig = {
  slug: 'bankAccounts',
  labels: { singular: 'Račun', plural: 'Računi' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'number',
    defaultColumns: ['number', 'bank', 'inUseFrom', 'forAcademy'],
    description: 'Bank accounts, and which one the Akademija is paid into.',
  },
  access: { read: editorOrAdmin, create: adminOnly, update: adminOnly, delete: adminOnly },
  hooks: { afterChange: [logRowChanges('bankAccounts')] },
  fields: [
    {
      name: 'number',
      type: 'text',
      required: true,
      unique: true,
      validate: (value: unknown) => {
        if (typeof value !== 'string') return 'The account number.';
        const digits = value.replace(/\D/g, '');
        if (digits.length !== 18) return 'A Serbian account has eighteen digits.';
        // The last two digits check the first sixteen, by ISO 7064 MOD 97-10.
        const body = digits.slice(0, 3) + digits.slice(3, 16);
        let remainder = 0;
        for (const character of `${body}00`) {
          remainder = (remainder * 10 + Number(character)) % 97;
        }
        const control = 98 - remainder;
        return String(control).padStart(2, '0') === digits.slice(16)
          ? true
          : 'Those check digits do not match the rest of the number.';
      },
      admin: {
        description: 'Eighteen digits, with or without dashes: 340-0001000152520-11.',
      },
    },
    { name: 'bank', type: 'text', required: true },
    dayOnlyField({
      name: 'inUseFrom',
      required: true,
      admin: {
        description: 'An invoice takes the account that was in use on the day it was issued.',
      },
    }),
    dayOnlyField({ name: 'inUseUntil' }),
    {
      name: 'forAcademy',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'The account the Akademija’s invoices and QR codes carry.' },
    },
    {
      name: 'statementMapping',
      type: 'group',
      label: 'How a statement from this bank is read',
      admin: {
        description:
          'Saved once per account: which column of an exported statement holds which field. A new bank is a new mapping, not new code.',
      },
      fields: [
        {
          name: 'delimiter',
          type: 'select',
          defaultValue: ';',
          options: [
            { label: 'Semicolon ;', value: ';' },
            { label: 'Comma ,', value: ',' },
            { label: 'Tab', value: '\t' },
          ],
        },
        { name: 'date', type: 'text', admin: { description: 'The column heading for the date.' } },
        { name: 'amount', type: 'text' },
        { name: 'payerName', type: 'text' },
        { name: 'payerAccount', type: 'text' },
        { name: 'model', type: 'text' },
        { name: 'reference', type: 'text' },
        { name: 'purpose', type: 'text' },
        {
          name: 'decimalComma',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'On, 1.234,56 is read as one thousand two hundred and thirty-four.',
          },
        },
      ],
    },
  ],
};

/**
 * A payment that arrived.
 *
 * Veljko enters it by hand from the statement in his inbox, or imports a
 * statement file and maps its columns once. Either way it lands here and is
 * matched the same way: by the reference first, then by amount and PIB. A
 * payment nobody can match waits in the queue rather than being guessed at.
 */
export const Payments: CollectionConfig = {
  slug: 'payments',
  labels: { singular: 'Uplata', plural: 'Uplate' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'reference',
    defaultColumns: ['receivedOn', 'amount', 'payerName', 'reference', 'status', 'order'],
    description: 'Money that arrived, and which pro forma it belongs to.',
  },
  access: { read: editorOrAdmin, create: editorOrAdmin, update: editorOrAdmin, delete: adminOnly },
  fields: [
    dayOnlyField({ name: 'receivedOn', required: true }),
    {
      name: 'amount',
      type: 'number',
      required: true,
      admin: { description: 'In dinars, as the statement writes it: 28800.00' },
    },
    { name: 'payerName', type: 'text' },
    { name: 'payerAccount', type: 'text' },
    { name: 'payerPib', type: 'text', label: 'Payer PIB' },
    { name: 'model', type: 'text', defaultValue: '97' },
    { name: 'reference', type: 'text', index: true },
    { name: 'purpose', type: 'text' },
    { name: 'statementNumber', type: 'text' },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'unmatched',
      index: true,
      options: [
        { label: 'Waiting to be matched', value: 'unmatched' },
        { label: 'Matched', value: 'matched' },
        { label: 'Not ours', value: 'ignored' },
      ],
    },
    { name: 'order', type: 'relationship', relationTo: 'orders', index: true },
    { name: 'matchedBy', type: 'text', admin: { readOnly: true } },
    { name: 'note', type: 'textarea' },
    { name: 'importBatch', type: 'text', admin: { readOnly: true } },
    {
      name: 'actions',
      type: 'ui',
      admin: { components: { Field: '@/payload/components/payment-actions#PaymentActions' } },
    },
  ],
};

/** A row nobody may write through the API: the importer writes it. */
export const PaymentImports: CollectionConfig = {
  slug: 'paymentImports',
  labels: { singular: 'Uvoz izvoda', plural: 'Uvozi izvoda' },
  admin: { group: 'Akademija', useAsTitle: 'batch', hidden: true },
  access: { read: editorOrAdmin, create: noOne, update: noOne, delete: adminOnly },
  fields: [
    { name: 'batch', type: 'text', required: true },
    { name: 'account', type: 'relationship', relationTo: 'bankAccounts' },
    { name: 'rows', type: 'number' },
    { name: 'matched', type: 'number' },
    { name: 'note', type: 'textarea' },
  ],
};
