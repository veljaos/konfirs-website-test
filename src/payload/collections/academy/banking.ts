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
    description: 'Bankovni računi, i koji od njih je račun Akademije.',
  },
  access: { read: editorOrAdmin, create: adminOnly, update: adminOnly, delete: adminOnly },
  hooks: { afterChange: [logRowChanges('bankAccounts')] },
  fields: [
    {
      name: 'number',
      label: 'Broj računa',
      type: 'text',
      required: true,
      unique: true,
      validate: (value: unknown) => {
        if (typeof value !== 'string') return 'Broj računa.';
        const digits = value.replace(/\D/g, '');
        if (digits.length !== 18) return 'Srpski račun ima osamnaest cifara.';
        // The last two digits check the first sixteen, by ISO 7064 MOD 97-10.
        const body = digits.slice(0, 3) + digits.slice(3, 16);
        let remainder = 0;
        for (const character of `${body}00`) {
          remainder = (remainder * 10 + Number(character)) % 97;
        }
        const control = 98 - remainder;
        return String(control).padStart(2, '0') === digits.slice(16)
          ? true
          : 'Kontrolne cifre ne odgovaraju ostatku broja.';
      },
      admin: {
        description: 'Osamnaest cifara, sa crticama ili bez njih: 340-0001000152520-11.',
      },
    },
    { name: 'bank', label: 'Banka', type: 'text', required: true },
    dayOnlyField({
      name: 'inUseFrom',
      label: 'U upotrebi od',
      required: true,
      admin: {
        description: 'Faktura nosi račun koji je važio na dan izdavanja.',
      },
    }),
    dayOnlyField({ name: 'inUseUntil', label: 'U upotrebi do' }),
    {
      name: 'forAcademy',
      label: 'Račun Akademije',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Račun koji stoji na fakturama i QR kodovima Akademije.' },
    },
    {
      name: 'statementMapping',
      type: 'group',
      label: 'Kako se čita izvod iz ove banke',
      admin: {
        description:
          'Čuva se jednom po računu: koja kolona izvoza nosi koji podatak. Nova banka je novo mapiranje, a ne nov kod.',
      },
      fields: [
        {
          name: 'delimiter',
          label: 'Razdvajač',
          type: 'select',
          defaultValue: ';',
          options: [
            { label: 'Tačka i zarez ;', value: ';' },
            { label: 'Zarez ,', value: ',' },
            { label: 'Tabulator', value: '\t' },
          ],
        },
        {
          name: 'date',
          label: 'Datum',
          type: 'text',
          admin: { description: 'Naziv kolone sa datumom.' },
        },
        { name: 'amount', label: 'Iznos', type: 'text' },
        { name: 'payerName', label: 'Naziv platioca', type: 'text' },
        { name: 'payerAccount', label: 'Račun platioca', type: 'text' },
        { name: 'model', label: 'Model', type: 'text' },
        { name: 'reference', label: 'Poziv na broj', type: 'text' },
        { name: 'purpose', label: 'Svrha', type: 'text' },
        {
          name: 'decimalComma',
          label: 'Decimalni zarez',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Uključeno, 1.234,56 se čita kao hiljadu dvesta trideset četiri.',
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
    useAsTitle: 'title',
    defaultColumns: ['receivedOn', 'amount', 'payerName', 'reference', 'status', 'order'],
    description: 'Novac koji je stigao, i kom predračunu pripada.',
  },
  access: { read: editorOrAdmin, create: editorOrAdmin, update: editorOrAdmin, delete: adminOnly },
  fields: [
    {
      // A payment with no title read as "[Bez naziva]" in every list it
      // appeared in, because its only name was a reference that is typed in
      // last. This is what it is: how much, and when. Written rather than
      // computed on read, because Payload will only title a document by a
      // field it can sort and search.
      name: 'title',
      type: 'text',
      label: 'Naziv',
      index: true,
      admin: { readOnly: true, position: 'sidebar' },
      hooks: {
        beforeChange: [
          ({ siblingData }) => {
            const row = siblingData as Record<string, unknown>;
            const amount = Number(row.amount ?? 0);
            const day = String(row.receivedOn ?? '').slice(0, 10);
            const written = day ? day.split('-').reverse().join('.') : '';
            if (!amount && !written) return 'Nova uplata';
            const sum = new Intl.NumberFormat('sr-Latn-RS', {
              minimumFractionDigits: 2,
            }).format(amount);
            return `${sum} RSD${written ? ` · ${written}.` : ''}`;
          },
        ],
      },
    },
    dayOnlyField({
      name: 'receivedOn',
      label: 'Datum uplate',
      required: true,
    }),
    {
      name: 'amount',
      label: 'Iznos',
      type: 'number',
      required: true,
      admin: { description: 'U dinarima, onako kako piše u izvodu: 28800.00' },
    },
    { name: 'payerName', label: 'Naziv platioca', type: 'text' },
    { name: 'payerAccount', label: 'Račun platioca', type: 'text' },
    { name: 'payerPib', type: 'text', label: 'PIB uplatioca' },
    { name: 'model', label: 'Model', type: 'text', defaultValue: '97' },
    { name: 'reference', label: 'Poziv na broj', type: 'text', index: true },
    { name: 'purpose', label: 'Svrha', type: 'text' },
    { name: 'statementNumber', label: 'Broj izvoda', type: 'text' },
    {
      name: 'status',
      label: 'Stanje',
      type: 'select',
      required: true,
      defaultValue: 'unmatched',
      index: true,
      options: [
        { label: 'Čeka povezivanje', value: 'unmatched' },
        { label: 'Povezano', value: 'matched' },
        { label: 'Nije naše', value: 'ignored' },
      ],
    },
    { name: 'order', label: 'Porudžbina', type: 'relationship', relationTo: 'orders', index: true },
    { name: 'matchedBy', label: 'Povezano po', type: 'text', admin: { readOnly: true } },
    { name: 'note', label: 'Beleška', type: 'textarea' },
    { name: 'importBatch', label: 'Uvoz', type: 'text', admin: { readOnly: true } },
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
    { name: 'batch', label: 'Oznaka uvoza', type: 'text', required: true },
    { name: 'account', label: 'Račun', type: 'relationship', relationTo: 'bankAccounts' },
    { name: 'rows', label: 'Redova', type: 'number' },
    { name: 'matched', label: 'Povezano', type: 'number' },
    { name: 'note', label: 'Beleška', type: 'textarea' },
  ],
};
