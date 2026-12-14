import type { GlobalConfig } from 'payload';
import { logGlobalChanges } from '../hooks/settings-log';
import { anyone, editorOrAdmin } from '../access';
import { dayOnlyField } from '../fields/day';

/**
 * The yearly tax parameters every calculator reads. One row per year, with
 * the date it starts applying from; a figure that changes in the middle of a
 * year gets a row of its own, and a calculation for an earlier day still
 * reads the row that was in force then. A calculator that finds no row at all
 * falls back to the figures bundled in lib/calculators/parameters.ts, which
 * is a safety net and not the place to keep a yearly figure.
 *
 * Every field says which official act its figure comes from, so whoever
 * types the new year in knows what to look up and what to check it against.
 * The acts are named, never the figures: a number nobody has confirmed stays
 * out of the code.
 *
 * The 2027 figures are Veljko's to confirm; the seeded row is marked as not
 * yet confirmed so nothing quotes it as settled.
 */
export const CalculatorParameters: GlobalConfig = {
  slug: 'calculatorParameters',
  hooks: { afterChange: [logGlobalChanges('calculatorParameters')] },
  label: 'Calculator parameters',
  admin: { group: 'Settings' },
  access: { read: anyone, update: editorOrAdmin },
  fields: [
    {
      name: 'years',
      type: 'array',
      labels: { singular: 'Year', plural: 'Years' },
      fields: [
        {
          name: 'year',
          type: 'number',
          required: true,
          min: 2020,
          max: 2100,
          admin: { description: 'The tax year these figures belong to.' },
        },
        dayOnlyField({
          name: 'validFrom',
          required: true,
          label: 'Važi od',
          admin: {
            description:
              'The day these figures start applying from. A calculation for an earlier day reads the row before this one.',
          },
        }),
        {
          name: 'confirmed',
          type: 'checkbox',
          defaultValue: false,
          label: 'Figures confirmed',
          admin: { description: 'Unconfirmed figures are shown with a warning on the calculator.' },
        },
        {
          name: 'salary',
          type: 'group',
          label: 'Salary and contributions',
          fields: [
            {
              name: 'minimumGross',
              type: 'number',
              label: 'Minimalna osnovica',
              admin: {
                description:
                  'Zakon o doprinosima za obavezno socijalno osiguranje, član 37. Objavljuje se u Službenom glasniku za svaku godinu.',
              },
            },
            {
              name: 'maximumBase',
              type: 'number',
              label: 'Najviša osnovica',
              admin: {
                description:
                  'Zakon o doprinosima za obavezno socijalno osiguranje, član 42. Petostruka prosečna zarada, objavljuje je RZS.',
              },
            },
            {
              name: 'taxFreeAmount',
              type: 'number',
              label: 'Neoporezivi iznos',
              admin: {
                description:
                  'Zakon o porezu na dohodak građana, član 15a. Usklađuje se godišnje i objavljuje u Službenom glasniku.',
              },
            },
            {
              name: 'incomeTaxRate',
              type: 'number',
              label: 'Stopa poreza na zaradu, %',
              admin: { description: 'Zakon o porezu na dohodak građana, član 16.' },
            },
            {
              name: 'pensionEmployee',
              type: 'number',
              label: 'PIO, zaposleni, %',
              admin: { description: 'Zakon o doprinosima, član 44.' },
            },
            {
              name: 'pensionEmployer',
              type: 'number',
              label: 'PIO, poslodavac, %',
              admin: { description: 'Zakon o doprinosima, član 44.' },
            },
            {
              name: 'healthEmployee',
              type: 'number',
              label: 'Zdravstvo, zaposleni, %',
              admin: { description: 'Zakon o doprinosima, član 44.' },
            },
            {
              name: 'healthEmployer',
              type: 'number',
              label: 'Zdravstvo, poslodavac, %',
              admin: { description: 'Zakon o doprinosima, član 44.' },
            },
            {
              name: 'unemploymentEmployee',
              type: 'number',
              label: 'Nezaposlenost, zaposleni, %',
              admin: { description: 'Zakon o doprinosima, član 44.' },
            },
          ],
        },
        {
          name: 'vat',
          type: 'group',
          label: 'VAT',
          fields: [
            {
              name: 'registrationThreshold',
              type: 'number',
              label: 'Prag za PDV',
              admin: { description: 'Zakon o porezu na dodatu vrednost, član 33.' },
            },
            {
              name: 'standardRate',
              type: 'number',
              label: 'Opšta stopa, %',
              admin: { description: 'Zakon o PDV, član 23, stav 1.' },
            },
            {
              name: 'reducedRate',
              type: 'number',
              label: 'Posebna stopa, %',
              admin: { description: 'Zakon o PDV, član 23, stav 2.' },
            },
          ],
        },
        {
          name: 'flatTax',
          type: 'group',
          label: 'Paušal',
          fields: [
            {
              name: 'revenueLimit',
              type: 'number',
              label: 'Limit prihoda',
              admin: {
                description:
                  'Zakon o porezu na dohodak građana, član 40. Prihod preko kojeg se gubi pravo na paušal.',
              },
            },
            {
              name: 'municipalityGroups',
              type: 'array',
              labels: { singular: 'Municipality group', plural: 'Municipality groups' },
              admin: {
                description:
                  'Uredba o bližim uslovima, kriterijumima i elementima za paušalno oporezivanje: grupe opština i njihovi koeficijenti.',
              },
              fields: [
                {
                  name: 'group',
                  type: 'text',
                  required: true,
                  admin: { description: 'Oznaka grupe iz Uredbe, na primer I, II, III ili IV.' },
                },
                {
                  name: 'coefficient',
                  type: 'number',
                  required: true,
                  admin: { description: 'Koeficijent grupe iz Uredbe.' },
                },
                {
                  name: 'municipalities',
                  type: 'textarea',
                  admin: { description: 'One municipality per line.' },
                },
              ],
            },
            {
              name: 'activityCoefficients',
              type: 'array',
              // Postgres truncates identifiers at 63 characters, and the
              // generated name for this array's localized table is longer.
              dbName: 'calc_activity',
              labels: { singular: 'Activity', plural: 'Activities' },
              admin: {
                description:
                  'Uredba o paušalnom oporezivanju, prilog sa polaznim osnovicama po delatnosti. Šifre su iz Uredbe o klasifikaciji delatnosti.',
              },
              fields: [
                {
                  name: 'code',
                  type: 'text',
                  required: true,
                  admin: { description: 'Šifra delatnosti, na primer 62.01.' },
                },
                { name: 'label', type: 'text', localized: true },
                {
                  name: 'coefficient',
                  type: 'number',
                  required: true,
                  label: 'Polazna osnovica',
                  admin: { description: 'Mesečna polazna osnovica za ovu delatnost, iz Uredbe.' },
                },
              ],
            },
          ],
        },
        {
          name: 'formation',
          type: 'group',
          label: 'Company formation',
          fields: [
            {
              name: 'aprFeeDoo',
              type: 'number',
              label: 'APR, d.o.o.',
              admin: {
                description:
                  'Odluka o naknadama za poslove registracije koje pruža Agencija za privredne registre, tarifa za osnivanje privrednog društva.',
              },
            },
            {
              name: 'aprFeeEntrepreneur',
              type: 'number',
              label: 'APR, preduzetnik',
              admin: {
                description: 'Odluka o naknadama APR, tarifa za registraciju preduzetnika.',
              },
            },
            {
              name: 'sealAndBank',
              type: 'number',
              label: 'Pečat i banka, procena',
              admin: {
                description:
                  'Nije propisano: tržišna procena troška pečata i otvaranja računa. Zato je i označeno kao procena.',
              },
            },
            {
              name: 'minimumCapital',
              type: 'number',
              label: 'Najmanji osnovni kapital',
              admin: { description: 'Zakon o privrednim društvima, član 145.' },
            },
          ],
        },
        {
          name: 'raw',
          type: 'json',
          admin: { description: 'Anything a calculator needs that has no field yet.' },
        },
      ],
    },
  ],
};
