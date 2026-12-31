import type { CollectionConfig } from 'payload';
import { adminOnly, ownedByUser } from '../access';
import { dayOnlyField } from '../fields/day';
import { withdrawalCalculated, withdrawalDone } from '../hooks/withdrawal';

const moment = { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy. HH:mm' } as const;

/**
 * A private buyer changed their mind.
 *
 * The site takes the statement, closes what was open and works out the sum.
 * Sending the money is a person's job: they do it at the bank and write the
 * day down here.
 */
export const Withdrawals: CollectionConfig = {
  slug: 'withdrawals',
  labels: { singular: 'Odustanak', plural: 'Odustanci' },
  admin: {
    group: 'Prodaja',
    useAsTitle: 'name',
    defaultColumns: ['name', 'order', 'state', 'amount', 'returnBy', 'returnedOn'],
    description:
      'Izjave kupaca da odustaju. Obračun je već napravljen: proverite iznos, vratite novac istim putem kojim je i plaćen, pa upišite dan.',
  },
  access: { read: ownedByUser('user'), create: adminOnly, update: adminOnly, delete: adminOnly },
  hooks: { beforeChange: [withdrawalCalculated], afterChange: [withdrawalDone] },
  fields: [
    {
      name: 'state',
      label: 'Stanje',
      type: 'select',
      defaultValue: 'open',
      index: true,
      options: [
        { label: 'Nije povezan sa porudžbinom', value: 'unmatched' },
        { label: 'Čeka povraćaj', value: 'open' },
        { label: 'Novac je vraćen', value: 'returned' },
        { label: 'Nema šta da se vrati', value: 'nothing' },
      ],
      admin: { readOnly: true, position: 'sidebar' },
    },
    dayOnlyField({
      name: 'returnBy',
      label: 'Vratiti najkasnije',
      admin: { readOnly: true, position: 'sidebar' },
    }),
    {
      type: 'row',
      fields: [
        { name: 'name', label: 'Ime i prezime', type: 'text', required: true },
        { name: 'email', label: 'Imejl', type: 'email', required: true },
      ],
    },
    { name: 'address', label: 'Adresa', type: 'text' },
    {
      type: 'row',
      fields: [
        {
          name: 'statedAt',
          label: 'Kada je izjava poslata',
          type: 'date',
          required: true,
          defaultValue: () => new Date().toISOString(),
          admin: {
            width: '50%',
            date: moment,
            description:
              'Izjavu koja stigne poštom ili imejlom upišite ovde sami, sa danom kada je poslata: računa se dan slanja.',
          },
        },
        {
          name: 'how',
          label: 'Kako je stigla',
          type: 'select',
          defaultValue: 'site',
          options: [
            { label: 'Sa sajta', value: 'site' },
            { label: 'Imejlom', value: 'email' },
            { label: 'Poštom', value: 'post' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'number',
      label: 'Broj predračuna koji je kupac naveo',
      type: 'text',
    },
    {
      name: 'order',
      label: 'Porudžbina',
      type: 'relationship',
      relationTo: 'orders',
      index: true,
      admin: {
        description:
          'Sajt je povezuje sam kada se broj i imejl slažu. Ako je prazna, izaberite je i sačuvajte: obračun se tada napravi.',
      },
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      admin: { hidden: true },
    },
    {
      name: 'reason',
      label: 'Razlog',
      type: 'textarea',
      admin: { description: 'Kupac ne mora da ga navede.' },
    },
    {
      name: 'statement',
      label: 'Izjava, od reči do reči',
      type: 'textarea',
      admin: { readOnly: true },
    },
    {
      type: 'collapsible',
      label: 'Obračun',
      fields: [
        {
          name: 'explanation',
          label: 'Kako je izračunato',
          type: 'textarea',
          admin: { readOnly: true },
        },
        {
          name: 'calculated',
          label: 'Po zakonu se vraća, sa PDV-om',
          type: 'number',
          admin: { readOnly: true },
        },
        {
          name: 'amount',
          label: 'Vraćate, sa PDV-om',
          type: 'number',
          min: 0,
          admin: { description: 'Popunjeno je. Kada ga promenite, upišite zašto.' },
        },
        {
          name: 'amountReason',
          label: 'Zašto je iznos drugačiji',
          type: 'text',
          admin: {
            condition: (data) =>
              typeof data?.calculated === 'number' && data.amount !== data.calculated,
          },
          validate: (value: unknown, { data }: { data: unknown }) => {
            const row = data as { calculated?: number | null; amount?: number | null };
            if (typeof row.calculated !== 'number' || typeof row.amount !== 'number') return true;
            if (row.amount === row.calculated) return true;
            return typeof value === 'string' && value.trim()
              ? true
              : 'Iznos je drugačiji od obračuna. Upišite zašto.';
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Povraćaj',
      admin: {
        description:
          'Novac vraćate Vi, istim putem kojim je plaćen i bez troškova za kupca. Plaćeno karticom vraća se dugmetom na porudžbini.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            dayOnlyField({
              name: 'returnedOn',
              label: 'Novac vraćen',
              admin: { width: '50%', description: 'Kada upišete dan, kupac dobija poruku.' },
            }),
            {
              name: 'fiscalRef',
              label: 'Fiskalni račun za povraćaj',
              type: 'text',
              admin: {
                width: '50%',
                description:
                  'Broj računa „Promet refundacija” iz ESIR-a, ako je za kupovinu izdat fiskalni račun.',
              },
            },
          ],
        },
        { name: 'note', label: 'Beleška', type: 'textarea' },
      ],
    },
  ],
};
