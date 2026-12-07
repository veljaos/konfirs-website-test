import type { GlobalConfig } from 'payload';
import { anyone, editorOrAdmin } from '../access';

/**
 * The yearly tax parameters every calculator reads. One row per year, with
 * the date it starts applying from. A calculator that finds no row for the
 * year it is asked about falls back to the figures bundled in
 * lib/calculators/parameters.ts, and says which year it used either way.
 *
 * The 2027 figures are Veljko's to confirm; the seeded row is marked as not
 * yet confirmed so nothing quotes it as settled.
 */
export const CalculatorParameters: GlobalConfig = {
  slug: 'calculatorParameters',
  label: 'Calculator parameters',
  admin: { group: 'Settings' },
  access: { read: anyone, update: editorOrAdmin },
  fields: [
    {
      name: 'years',
      type: 'array',
      labels: { singular: 'Year', plural: 'Years' },
      fields: [
        { name: 'year', type: 'number', required: true, min: 2020, max: 2100 },
        {
          name: 'validFrom',
          type: 'date',
          required: true,
          admin: { date: { pickerAppearance: 'dayOnly' } },
        },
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
            { name: 'minimumGross', type: 'number', label: 'Minimalna osnovica' },
            { name: 'maximumBase', type: 'number', label: 'Najviša osnovica' },
            { name: 'taxFreeAmount', type: 'number', label: 'Neoporezivi iznos' },
            { name: 'incomeTaxRate', type: 'number', label: 'Stopa poreza na zaradu, %' },
            { name: 'pensionEmployee', type: 'number', label: 'PIO, zaposleni, %' },
            { name: 'pensionEmployer', type: 'number', label: 'PIO, poslodavac, %' },
            { name: 'healthEmployee', type: 'number', label: 'Zdravstvo, zaposleni, %' },
            { name: 'healthEmployer', type: 'number', label: 'Zdravstvo, poslodavac, %' },
            { name: 'unemploymentEmployee', type: 'number', label: 'Nezaposlenost, zaposleni, %' },
          ],
        },
        {
          name: 'vat',
          type: 'group',
          label: 'VAT',
          fields: [
            { name: 'registrationThreshold', type: 'number', label: 'Prag za PDV' },
            { name: 'standardRate', type: 'number', label: 'Opšta stopa, %' },
            { name: 'reducedRate', type: 'number', label: 'Posebna stopa, %' },
          ],
        },
        {
          name: 'flatTax',
          type: 'group',
          label: 'Paušal',
          fields: [
            { name: 'revenueLimit', type: 'number', label: 'Limit prihoda' },
            {
              name: 'municipalityGroups',
              type: 'array',
              labels: { singular: 'Municipality group', plural: 'Municipality groups' },
              fields: [
                { name: 'group', type: 'text', required: true },
                { name: 'coefficient', type: 'number', required: true },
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
              fields: [
                { name: 'code', type: 'text', required: true },
                { name: 'label', type: 'text', localized: true },
                { name: 'coefficient', type: 'number', required: true },
              ],
            },
          ],
        },
        {
          name: 'formation',
          type: 'group',
          label: 'Company formation',
          fields: [
            { name: 'aprFeeDoo', type: 'number', label: 'APR, d.o.o.' },
            { name: 'aprFeeEntrepreneur', type: 'number', label: 'APR, preduzetnik' },
            { name: 'sealAndBank', type: 'number', label: 'Pečat i banka, procena' },
            { name: 'minimumCapital', type: 'number', label: 'Najmanji osnovni kapital' },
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
