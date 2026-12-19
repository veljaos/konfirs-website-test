import type { CollectionConfig } from 'payload';
import { CALCULATOR_KIND_LABELS, CALCULATOR_KINDS } from '@/lib/calculators/kinds';
import { anyone, editorForTheirSites } from '../access';
import { placeholderField, seoField, siteField, slugField } from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';
import { searchFields } from '../fields/search';

/**
 * A calculator row is the page around a calculator: its name, what it is for,
 * and which component runs it. The arithmetic is a pure function in
 * lib/calculators, unit-tested against hand-computed cases; the yearly
 * parameters are in the `calculatorParameters` global.
 */
export const Calculators: CollectionConfig = {
  slug: 'calculators',
  labels: { singular: 'Kalkulator', plural: 'Kalkulatori' },
  admin: { group: 'Sadržaj', useAsTitle: 'name', defaultColumns: ['name', 'kind', 'site'] },
  access: {
    read: anyone,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  hooks: {
    beforeValidate: [uniqueSlugPerSiteAndLocale('calculators')],
    afterChange: [indexOnChange],
    afterDelete: [dropFromIndex],
  },
  fields: [
    siteField(),
    { name: 'name', type: 'text', localized: true, required: true },
    slugField('name'),
    placeholderField(),
    {
      name: 'kind',
      type: 'select',
      required: true,
      options: CALCULATOR_KINDS.map((kind) => ({
        label: CALCULATOR_KIND_LABELS[kind],
        value: kind,
      })),
      admin: {
        description: 'Bira deo koda koji ga računa. Nova vrsta je jedan fajl i jedan red ovde.',
      },
    },
    { name: 'description', type: 'textarea', localized: true, required: true },
    {
      name: 'sample',
      label: 'Kratko, krupno',
      type: 'text',
      localized: true,
      admin: {
        description:
          'Dve do tri reči koje stoje krupno na kartici: „Bruto → neto”, „PDV prag”. Prazno, stoji naziv.',
      },
    },
    {
      name: 'answers',
      label: 'Na šta odgovara',
      type: 'text',
      localized: true,
      admin: {
        description:
          'Jedna rečenica, na spisku kalkulatora: pitanje na koje ovaj kalkulator odgovara.',
      },
    },
    {
      name: 'inputs',
      label: 'Šta treba uneti',
      type: 'array',
      labels: { singular: 'Unos', plural: 'Unosi' },
      fields: [{ name: 'text', type: 'text', localized: true, required: true }],
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
        description:
          'Kratko, dve do četiri stavke. Stoji na kartici, da se vidi šta treba pripremiti.',
      },
    },
    {
      name: 'popular',
      label: 'Često korišćen',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Stoji u redu „Popularno” na vrhu spiska.',
      },
    },
    {
      name: 'assumptions',
      type: 'array',
      labels: { singular: 'Pretpostavka', plural: 'Pretpostavke' },
      fields: [{ name: 'text', type: 'text', localized: true, required: true }],
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
        description: 'Šta rezultat uzima zdravo za gotovo. Stoji ispod rezultata.',
      },
    },
    {
      name: 'quickAmounts',
      label: 'Brzi iznosi',
      type: 'array',
      labels: { singular: 'Iznos', plural: 'Iznosi' },
      maxRows: 4,
      fields: [{ name: 'amount', type: 'number', required: true, min: 0 }],
      admin: {
        components: { RowLabel: '@/payload/components/row-label#AmountRow' },
        description:
          'Do četiri iznosa koja se nude kao dugmad iznad polja, da posetilac ne kuca ništa. Prazno, dugmad nema.',
      },
    },
    {
      name: 'criteria',
      label: 'Kriterijumi',
      type: 'array',
      localized: true,
      labels: { singular: 'Kriterijum', plural: 'Kriterijumi' },
      fields: [{ name: 'text', type: 'textarea', localized: true, required: true }],
      admin: {
        condition: (_data, siblingData) => siblingData?.kind === 'test-samostalnosti',
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
        description:
          'Spisak kriterijuma koje čitalac štiklira, redom iz propisa. Tekst je Vaš: menja se ovde, bez izmene koda.',
      },
    },
    {
      name: 'failThreshold',
      label: 'Od koliko ispunjenih test pada',
      type: 'number',
      min: 1,
      defaultValue: 5,
      admin: {
        condition: (_data, siblingData) => siblingData?.kind === 'test-samostalnosti',
        description:
          'Koliko ispunjenih kriterijuma znači da test nije prošao. Po važećem zakonu pet od devet.',
      },
    },
    {
      name: 'parametersByYear',
      type: 'json',
      admin: {
        description:
          'Vrednosti samo za ovaj kalkulator, po godinama. Prazno, uzimaju se zajedničke vrednosti.',
      },
    },
    seoField(),
    searchFields(),
  ],
};
