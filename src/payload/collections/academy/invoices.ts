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
      'Predračuni, avansne i konačne fakture. Ovde dobijaju broj, crta ih Liro Folio, i posle izdavanja se ne menjaju.',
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
    { name: 'number', label: 'Broj', type: 'text', required: true, unique: true, index: true },
    {
      name: 'series',
      label: 'Serija',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Predračun (KA-P)', value: 'P' },
        { label: 'Avansna faktura (KA-A)', value: 'A' },
        { label: 'Konačna faktura (KA-F)', value: 'F' },
      ],
    },
    { name: 'year', label: 'Godina', type: 'number', required: true, index: true },
    { name: 'counter', label: 'Redni broj', type: 'number', required: true },
    { name: 'order', label: 'Porudžbina', type: 'relationship', relationTo: 'orders', index: true },
    { name: 'user', label: 'Korisnik', type: 'relationship', relationTo: 'users', index: true },
    dayOnlyField({ name: 'issuedOn', label: 'Datum izdavanja', required: true }),
    dayOnlyField({ name: 'supplyDate' }),
    {
      name: 'amountNet',
      label: 'Osnovica',
      type: 'number',
      admin: {
        description: 'U parama, onako kako je izračunato. U PDF-u stoje odštampani iznosi.',
      },
    },
    { name: 'amountVat', label: 'PDV', type: 'number' },
    { name: 'amountGross', label: 'Ukupno', type: 'number' },
    {
      name: 'reference',
      label: 'Poziv na broj',
      type: 'text',
      admin: { description: 'Poziv na broj po modelu 97.' },
    },
    { name: 'ipsPayload', label: 'IPS zapis', type: 'textarea', admin: { readOnly: true } },
    {
      name: 'document',
      label: 'Dokument',
      type: 'textarea',
      // A textarea refuses anything over forty thousand characters unless it
      // is told otherwise, and an invoice with many lines is longer than it
      // looks. The pictures are not kept here at all.
      maxLength: 400_000,
      admin: {
        readOnly: true,
        description:
          'JSON koji je dobio Liro Folio, bez slika. Čuva se da bi fajl mogao ponovo da se nacrta.',
      },
    },
    { name: 'file', label: 'Fajl', type: 'relationship', relationTo: 'certificateFiles' },
    { name: 'sha256', label: 'Otisak', type: 'text', index: true },
    {
      name: 'sentAt',
      label: 'Poslato',
      type: 'date',
      admin: {
        readOnly: true,
        description: 'Kad je faktura otišla kupcu, e-poštom ili kroz SEF.',
      },
    },
    {
      name: 'sentHow',
      label: 'Kako je poslato',
      type: 'select',
      options: [
        { label: 'E-poštom', value: 'email' },
        { label: 'Kroz SEF', value: 'sef' },
        { label: 'Ručno', value: 'rucno' },
      ],
      admin: { readOnly: true },
    },
    { name: 'sentTo', label: 'Kome', type: 'text', admin: { readOnly: true } },
    {
      name: 'posaljite',
      label: 'Slanje',
      type: 'ui',
      admin: {
        components: { Field: '@/payload/components/invoice-actions#InvoiceActions' },
      },
    },
    {
      name: 'sef',
      type: 'group',
      label: 'SEF',
      fields: [
        {
          name: 'required',
          label: 'Obavezno kroz SEF',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Kupac je u sistemu elektronskih faktura, pa ova faktura pripada tamo.',
          },
        },
        {
          name: 'status',
          label: 'Stanje',
          type: 'select',
          defaultValue: 'nije-potrebno',
          index: true,
          options: [
            { label: 'Ne ide kroz SEF', value: 'nije-potrebno' },
            { label: 'Čeka slanje', value: 'ceka' },
            { label: 'Poslato', value: 'poslato' },
            { label: 'Odbijeno', value: 'greska' },
          ],
          admin: {
            description:
              'Faktura koja čeka slanje stoji u listi „Čeka slanje na SEF“, dok se ne pošalje ili dok je ne pošaljete ručno.',
          },
        },
        { name: 'sentAt', label: 'Poslato', type: 'date', admin: { readOnly: true } },
        { name: 'sefId', label: 'Oznaka u SEF-u', type: 'text', admin: { readOnly: true } },
        {
          name: 'attempts',
          label: 'Broj pokušaja',
          type: 'number',
          defaultValue: 0,
          admin: { readOnly: true },
        },
        {
          name: 'lastError',
          label: 'Poslednja greška',
          type: 'textarea',
          admin: {
            readOnly: true,
            description: 'Šta je SEF odgovorio kad slanje nije prošlo.',
          },
        },
        {
          name: 'lastTriedAt',
          label: 'Poslednji pokušaj',
          type: 'date',
          admin: { readOnly: true },
        },
        { name: 'note', type: 'textarea' },
      ],
    },
  ],
};
