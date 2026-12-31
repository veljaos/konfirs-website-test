import type { CollectionConfig, Field } from 'payload';
import { adminOnly, editorOrAdmin } from '../access';
import { slugField } from '../fields/common';
import { dropPrices, firstPrice, renamePrices } from '../hooks/prices';

/**
 * Everything that is sold: products, and what each is made of.
 *
 * None of these rows has a price on it. A price is a row of `prices` that
 * points at one of them, so all prices are on one screen, a new one can wait
 * for its day, and correcting a text never touches an amount.
 */
export const CATALOGUE_GROUP = 'Proizvodi i cene';

const access: CollectionConfig['access'] = {
  // What is hidden or only announced is read here too, so the pages ask for
  // it on the server and nobody asks for it from outside.
  read: editorOrAdmin,
  create: adminOnly,
  update: adminOnly,
  delete: adminOnly,
};

const sold: CollectionConfig['hooks'] = {
  afterChange: [firstPrice, renamePrices],
  beforeDelete: [dropPrices],
};

export const stateField: Field = {
  name: 'state',
  type: 'select',
  label: 'Stanje',
  required: true,
  defaultValue: 'shown',
  options: [
    { label: 'Prikazan', value: 'shown' },
    { label: 'Najavljen, ne prodaje se još', value: 'announced' },
    { label: 'Skriven', value: 'hidden' },
  ],
  admin: { position: 'sidebar' },
};

const productField: Field = {
  name: 'product',
  type: 'relationship',
  label: 'Proizvod',
  relationTo: 'products',
  required: true,
  index: true,
  admin: { position: 'sidebar' },
};

export const pricesField: Field = {
  name: 'pricesHere',
  type: 'ui',
  label: 'Cene',
  admin: { components: { Field: '@/payload/components/prices-here#PricesHere' } },
};

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Proizvod', plural: 'Proizvodi' },
  orderable: true,
  admin: {
    group: CATALOGUE_GROUP,
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'state'],
    description:
      'Šta se prodaje. Paketi, moduli, ograničenja i dodaci pripadaju proizvodu, a cene su na strani „Cene”.',
  },
  access,
  fields: [
    { name: 'name', type: 'text', label: 'Naziv', localized: true, required: true },
    {
      name: 'slug',
      type: 'text',
      label: 'Oznaka',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
        description: 'Kratka oznaka po kojoj strane traže proizvod. Ne menjajte je kasnije.',
      },
      validate: (value: unknown) =>
        typeof value === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)
          ? true
          : 'Mala slova bez kvačica, brojevi i crtica.',
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Jedna rečenica o proizvodu',
      localized: true,
    },
    stateField,
  ],
};

export const Plans: CollectionConfig = {
  slug: 'plans',
  labels: { singular: 'Paket', plural: 'Paketi' },
  orderable: true,
  admin: {
    group: CATALOGUE_GROUP,
    useAsTitle: 'name',
    defaultColumns: ['name', 'product', 'state', 'mostChosen'],
  },
  access,
  hooks: sold,
  fields: [
    { name: 'name', type: 'text', label: 'Naziv', localized: true, required: true },
    slugField('name'),
    productField,
    stateField,
    {
      name: 'description',
      type: 'textarea',
      label: 'Za koga je',
      localized: true,
    },
    {
      name: 'features',
      type: 'array',
      admin: { components: { RowLabel: '@/payload/components/row-label#TextRow' } },
      labels: { singular: 'Šta je uključeno', plural: 'Šta je uključeno' },
      fields: [{ name: 'item', type: 'text', localized: true, required: true }],
    },
    pricesField,
    {
      type: 'row',
      fields: [
        {
          name: 'mostChosen',
          type: 'checkbox',
          label: 'Istaknut',
          defaultValue: false,
          admin: { width: '33%', description: 'Samo istaknut paket ima puno dugme i oznaku.' },
        },
        {
          name: 'badge',
          type: 'text',
          label: 'Oznaka na istaknutom',
          localized: true,
          admin: {
            width: '67%',
            condition: (_data, siblings) => siblings?.mostChosen === true,
            description: 'Na primer „Najčešći izbor”.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'places',
          type: 'number',
          label: 'Broj osoba',
          min: 1,
          defaultValue: 1,
          admin: {
            width: '33%',
            description:
              'Koliko ljudi koristi jednu pretplatu. Onaj ko plati je prvi, a ostale poziva imejlom.',
          },
        },
        {
          name: 'opens',
          type: 'select',
          label: 'Šta otvara',
          hasMany: true,
          options: [
            { label: 'Bazu znanja', value: 'knowledge' },
            { label: 'Dokumente bez ograničenja', value: 'documents' },
            { label: 'Obuke', value: 'trainings' },
          ],
          admin: {
            width: '67%',
            description: 'Prazno: plaćanje ne otvara ništa na sajtu samo od sebe.',
          },
        },
      ],
    },
    {
      name: 'trainings',
      type: 'relationship',
      label: 'Koje obuke',
      relationTo: 'courses',
      hasMany: true,
      admin: {
        condition: (_data, siblings) =>
          Array.isArray(siblings?.opens) && siblings.opens.includes('trainings'),
        description: 'Prazno znači sve obuke koje se plaćaju.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'ctaLabel',
          type: 'text',
          label: 'Tekst na dugmetu',
          localized: true,
          admin: {
            width: '50%',
            description: 'Prazno: „Poručite” kada paket ima cenu, a „Pošaljite upit” dok je nema.',
          },
        },
        {
          name: 'ctaHref',
          type: 'text',
          label: 'Kuda dugme vodi',
          admin: { width: '50%', description: 'Prazno: na poručivanje, odnosno na upit.' },
        },
      ],
    },
  ],
};

export const Modules: CollectionConfig = {
  slug: 'modules',
  labels: { singular: 'Modul', plural: 'Moduli' },
  orderable: true,
  admin: {
    group: CATALOGUE_GROUP,
    useAsTitle: 'name',
    defaultColumns: ['name', 'product', 'state'],
    description: 'Deo proizvoda koji se uključuje. Za svaki paket piše da li je u njemu.',
  },
  access,
  hooks: sold,
  fields: [
    { name: 'name', type: 'text', label: 'Naziv', localized: true, required: true },
    productField,
    stateField,
    { name: 'description', type: 'text', label: 'Jedna rečenica: šta radi', localized: true },
    {
      name: 'inPlans',
      type: 'array',
      label: 'Po paketima',
      labels: { singular: 'Paket', plural: 'Po paketima' },
      admin: {
        description: 'Paket koji ovde ne stoji čita se kao „nije dostupno”.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'plan',
              type: 'relationship',
              label: 'Paket',
              relationTo: 'plans',
              required: true,
              admin: { width: '50%' },
            },
            {
              name: 'state',
              type: 'select',
              label: 'U tom paketu',
              required: true,
              defaultValue: 'available',
              options: [
                { label: 'Uključen', value: 'included' },
                { label: 'Može da se doda', value: 'available' },
                { label: 'Nije dostupan', value: 'no' },
              ],
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },
    pricesField,
  ],
};

export const Bundles: CollectionConfig = {
  slug: 'bundles',
  labels: { singular: 'Više zajedno', plural: 'Više zajedno (bundle)' },
  orderable: true,
  admin: {
    group: CATALOGUE_GROUP,
    useAsTitle: 'name',
    defaultColumns: ['name', 'product', 'state'],
    description:
      'Nekoliko modula ili obuka po jednoj ceni. Koliko se štedi računa se samo, iz pojedinačnih cena.',
  },
  access,
  hooks: sold,
  fields: [
    { name: 'name', type: 'text', label: 'Naziv', localized: true, required: true },
    slugField('name'),
    productField,
    stateField,
    { name: 'description', type: 'textarea', label: 'Za koga je', localized: true },
    {
      name: 'items',
      type: 'relationship',
      label: 'Šta je u njemu',
      relationTo: ['modules', 'courses'],
      hasMany: true,
      required: true,
      minRows: 2,
    },
    pricesField,
  ],
};

export const Limits: CollectionConfig = {
  slug: 'limits',
  labels: { singular: 'Ograničenje', plural: 'Ograničenja' },
  orderable: true,
  admin: {
    group: CATALOGUE_GROUP,
    useAsTitle: 'name',
    defaultColumns: ['name', 'unit', 'product', 'state'],
    description:
      'Koliko čega ide uz paket: korisnici, dokumenta, prostor. Novu vrstu dodajete ovde, bez izmene sajta.',
  },
  access,
  hooks: sold,
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'Naziv',
          localized: true,
          required: true,
          admin: { width: '50%', description: 'Na primer „Dokumenta mesečno”.' },
        },
        {
          name: 'unit',
          type: 'text',
          label: 'Jedinica',
          localized: true,
          admin: { width: '50%', description: 'Na primer GB. Prazno ako naziv kaže sve.' },
        },
      ],
    },
    productField,
    stateField,
    {
      name: 'inPlans',
      type: 'array',
      label: 'Po paketima',
      labels: { singular: 'Paket', plural: 'Po paketima' },
      admin: { description: 'Red se na sajtu vidi kada bar jedan paket ima broj.' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'plan',
              type: 'relationship',
              label: 'Paket',
              relationTo: 'plans',
              required: true,
              admin: { width: '40%' },
            },
            {
              name: 'amount',
              type: 'number',
              label: 'Koliko',
              min: 0,
              admin: { width: '30%', condition: (_data, siblings) => !siblings?.unlimited },
            },
            {
              name: 'unlimited',
              type: 'checkbox',
              label: 'Neograničeno',
              defaultValue: false,
              admin: { width: '30%' },
            },
          ],
        },
      ],
    },
    {
      name: 'step',
      type: 'number',
      label: 'Koliko ide u jedan korak preko toga',
      min: 1,
      admin: {
        description:
          'Na primer 100 dokumenata ili 10 GB. Cena koraka je na strani „Cene”. Prazno: ne može da se dokupi.',
      },
    },
    pricesField,
  ],
};

export const AddOns: CollectionConfig = {
  slug: 'addOns',
  labels: { singular: 'Dodatak', plural: 'Dodaci' },
  orderable: true,
  admin: {
    group: CATALOGUE_GROUP,
    useAsTitle: 'name',
    defaultColumns: ['name', 'unit', 'product', 'state'],
  },
  access,
  hooks: sold,
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'Naziv',
          localized: true,
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'unit',
          type: 'text',
          label: 'Jedinica',
          localized: true,
          admin: { width: '50%', description: 'Na primer „po zaposlenom”.' },
        },
      ],
    },
    productField,
    stateField,
    { name: 'description', type: 'text', label: 'Jedna rečenica: šta radi', localized: true },
    {
      name: 'plans',
      type: 'relationship',
      label: 'Za koje pakete',
      relationTo: 'plans',
      hasMany: true,
      admin: { description: 'Prazno znači za sve pakete tog proizvoda.' },
    },
    pricesField,
  ],
};
