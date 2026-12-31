import type { CollectionConfig } from 'payload';
import { adminOnly, editorOrAdmin } from '../access';
import { dayOnlyField } from '../fields/day';
import { asksTwice, namesItself } from '../hooks/prices';
import { CATALOGUE_GROUP } from './catalogue';

const amounts = (value: unknown) => value === 'amount' || value === 'from';

/**
 * One price of one thing.
 *
 * It is the only place an amount is kept. The regular price and what a
 * client pays stand in one row, because they are compared with each other.
 * A step ("from 3 people"), a price for a group and an earlier price are
 * rows of their own beside the ordinary one. Which one counts is decided in
 * `src/lib/prices/model.ts`.
 *
 * Read by staff only: a price that waits for its day is nobody else's
 * business before that day.
 */
export const Prices: CollectionConfig = {
  slug: 'prices',
  labels: { singular: 'Cena', plural: 'Sve cene' },
  versions: { drafts: false, maxPerDoc: 0 },
  admin: {
    group: CATALOGUE_GROUP,
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'amount', 'clientKind', 'clientAmount', 'validFrom', 'trial'],
    description:
      'Najlakše se menjaju na strani „Cene”, sve u jednoj tabeli. Ovde je jedna po jedna, sa istorijom pod „Verzije”.',
    listSearchableFields: ['title'],
  },
  access: { read: editorOrAdmin, create: adminOnly, update: adminOnly, delete: adminOnly },
  hooks: { beforeValidate: [asksTwice], beforeChange: [namesItself] },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Šta',
      index: true,
      admin: { readOnly: true, description: 'Slaže se samo iz onoga što je ispod.' },
    },
    {
      name: 'item',
      type: 'relationship',
      label: 'Čija je cena',
      relationTo: ['plans', 'modules', 'bundles', 'limits', 'addOns', 'servicePrices', 'courses'],
      required: true,
      index: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'kind',
          type: 'select',
          label: 'Redovna cena',
          required: true,
          defaultValue: 'amount',
          options: [
            { label: 'Iznos', value: 'amount' },
            { label: 'Od iznosa', value: 'from' },
            { label: 'Uključeno', value: 'included' },
            { label: 'Na upit', value: 'onRequest' },
            { label: 'Ne postoji', value: 'none' },
          ],
          admin: { width: '33%', description: 'Iznos koji je prazan piše „Na upit”.' },
        },
        {
          name: 'amount',
          type: 'number',
          label: 'Iznos bez PDV-a, RSD',
          admin: { width: '33%', condition: (_data, siblings) => amounts(siblings?.kind) },
        },
        {
          name: 'period',
          type: 'select',
          label: 'Plaća se',
          required: true,
          defaultValue: 'once',
          options: [
            { label: 'Jednokratno', value: 'once' },
            { label: 'Mesečno', value: 'month' },
            { label: 'Godišnje', value: 'year' },
          ],
          admin: { width: '34%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'clientKind',
          type: 'select',
          label: 'Za klijente Konfirsa',
          required: true,
          defaultValue: 'same',
          options: [
            { label: 'Ista kao redovna', value: 'same' },
            { label: 'Iznos', value: 'amount' },
            { label: 'Od iznosa', value: 'from' },
            { label: 'Popust u procentima', value: 'percent' },
            { label: 'Besplatno do broja osoba', value: 'free' },
            { label: 'Uključeno', value: 'included' },
            { label: 'Na upit', value: 'onRequest' },
            { label: 'Ne postoji', value: 'none' },
          ],
          admin: { width: '33%' },
        },
        {
          name: 'clientAmount',
          type: 'number',
          label: 'Iznos za klijente bez PDV-a, RSD',
          admin: { width: '33%', condition: (_data, siblings) => amounts(siblings?.clientKind) },
        },
        {
          name: 'clientPercent',
          type: 'number',
          label: 'Popust, %',
          admin: {
            width: '33%',
            condition: (_data, siblings) => siblings?.clientKind === 'percent',
          },
        },
        {
          name: 'clientFree',
          type: 'number',
          label: 'Besplatno do koliko osoba',
          min: 1,
          defaultValue: 1,
          admin: { width: '33%', condition: (_data, siblings) => siblings?.clientKind === 'free' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'basis',
          type: 'select',
          label: 'Za šta važi',
          required: true,
          defaultValue: 'each',
          options: [
            { label: 'Po osobi ili komadu', value: 'each' },
            { label: 'Za celu grupu', value: 'group' },
            { label: 'Obuka u firmi kupca', value: 'onsite' },
          ],
          admin: { width: '33%' },
        },
        {
          name: 'from',
          type: 'number',
          label: 'Od koliko',
          required: true,
          min: 1,
          defaultValue: 1,
          admin: {
            width: '33%',
            condition: (_data, siblings) => (siblings?.basis ?? 'each') === 'each',
            description: '1 je obična cena. 3 znači „od tri mesta naviše”.',
          },
        },
        {
          name: 'upTo',
          type: 'number',
          label: 'Do koliko osoba',
          min: 1,
          admin: {
            width: '33%',
            condition: (_data, siblings) => (siblings?.basis ?? 'each') !== 'each',
          },
        },
        {
          name: 'plan',
          type: 'relationship',
          label: 'Samo u paketu',
          relationTo: 'plans',
          admin: {
            width: '34%',
            description: 'Za modul, dodatak ili korak koji u ovom paketu košta drugačije.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        dayOnlyField({
          name: 'validFrom',
          label: 'Važi od',
          admin: { width: '50%', description: 'Dan u budućnosti: do tada važi stara cena.' },
        }),
        dayOnlyField({
          name: 'validUntil',
          label: 'Važi do',
          admin: {
            width: '50%',
            description: 'Samo za raniju, nižu cenu. Posle tog dana važi obična.',
          },
        }),
      ],
    },
    {
      name: 'trial',
      type: 'checkbox',
      label: 'Probna cena',
      defaultValue: false,
      admin: {
        description:
          'Vidi se dok je sajt zatvoren za Google, sa oznakom „probna”. Od dana otvaranja se ponaša kao da je prazna.',
      },
    },
    {
      name: 'sure',
      type: 'checkbox',
      label: 'Jeste, tako treba',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Štiklirajte kada čuvate cenu manju od nule ili cenu za klijente veću od redovne. Važi za to jedno čuvanje.',
      },
    },
  ],
};
