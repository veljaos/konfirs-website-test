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
 * Nothing here is a fixed shape beyond what a calculator actually reads by
 * name. The coefficients of the flat-tax decree are a table you fill in, not
 * four groups somebody carved into the code, because the decree has been
 * rewritten before and will be again; and anything with no field at all goes
 * into "Ostale vrednosti" with a key of its own. A new yearly figure is a row
 * in the admin, never a deploy.
 *
 * The 2027 figures are Veljko's to confirm; the seeded row is marked as not
 * yet confirmed so nothing quotes it as settled.
 */
export const CalculatorParameters: GlobalConfig = {
  slug: 'calculatorParameters',
  hooks: { afterChange: [logGlobalChanges('calculatorParameters')] },
  label: 'Vrednosti za kalkulatore',
  admin: { group: 'Podešavanja' },
  access: { read: anyone, update: editorOrAdmin },
  fields: [
    {
      name: 'years',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#YearRow' },
      },
      labels: { singular: 'Godina', plural: 'Godine' },
      fields: [
        {
          name: 'year',
          type: 'number',
          required: true,
          min: 2020,
          max: 2100,
          admin: { description: 'Poreska godina kojoj ovi brojevi pripadaju.' },
        },
        dayOnlyField({
          name: 'validFrom',
          required: true,
          label: 'Važi od',
          admin: {
            description: 'Dan od kog ovi brojevi važe. Račun za raniji dan čita prethodni red.',
          },
        }),
        {
          name: 'confirmed',
          type: 'checkbox',
          defaultValue: false,
          label: 'Brojevi potvrđeni',
          admin: { description: 'Nepotvrđeni brojevi se u kalkulatoru prikazuju uz upozorenje.' },
        },
        {
          name: 'salary',
          type: 'group',
          label: 'Zarade i doprinosi',
          fields: [
            {
              name: 'minimumBase',
              type: 'number',
              label: 'Najniža osnovica doprinosa',
              admin: {
                description:
                  'Zakon o doprinosima za obavezno socijalno osiguranje, član 37. Objavljuje se u Službenom glasniku za svaku godinu.',
              },
            },
            {
              name: 'maximumBase',
              type: 'number',
              label: 'Najviša osnovica doprinosa',
              admin: {
                description:
                  'Zakon o doprinosima za obavezno socijalno osiguranje, član 42. Petostruka prosečna zarada, objavljuje je RZS.',
              },
            },
            {
              name: 'minimumWage',
              type: 'number',
              label: 'Minimalna cena rada, neto po satu',
              admin: {
                description:
                  'Odluka o visini minimalne cene rada, objavljuje se u Službenom glasniku za svaku godinu.',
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
          label: 'PDV',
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
              name: 'coefficients',
              type: 'array',
              // Only the history gets the short name: spelled out, its table
              // of translations is 67 characters and Postgres keeps 63,
              // which stops `pnpm dev` at a question about a rename.
              dbName: ({ tableName }) =>
                tableName?.startsWith('_')
                  ? 'calc_coefficient'
                  : 'calculator_parameters_years_flat_tax_coefficients',
              labels: { singular: 'Koeficijent', plural: 'Koeficijenti' },
              admin: {
                components: { RowLabel: '@/payload/components/row-label#ValueRow' },
                description:
                  'Koeficijenti kojima se množi polazna osnovica, iz Uredbe o paušalnom oporezivanju koja je na snazi: po zoni, po vremenu od registracije, po godinama života i ostali. Upisujete koliko ih ima, kako se zovu i koliko iznose. Kalkulator nudi tačno ono što ovde stoji.',
              },
              fields: [
                {
                  name: 'key',
                  type: 'text',
                  required: true,
                  label: 'Ključ',
                  admin: {
                    description:
                      'Kratka oznaka bez razmaka, na primer zona-1 ili do-12-meseci. Po njoj kalkulator pamti izbor.',
                  },
                },
                {
                  name: 'label',
                  type: 'text',
                  required: true,
                  localized: true,
                  label: 'Naziv',
                  admin: { description: 'Kako piše u kalkulatoru, rečima.' },
                },
                {
                  name: 'value',
                  type: 'number',
                  required: true,
                  label: 'Vrednost',
                  admin: { description: 'Množilac, na primer 1,1 ili 0,85.' },
                },
                {
                  name: 'note',
                  type: 'text',
                  label: 'Napomena',
                  admin: { description: 'Član uredbe iz kog je, ako želite da zapišete.' },
                },
              ],
            },
            {
              // Short on purpose. Payload names a joined table after the path
              // to it, and Postgres cuts names at 63 characters: with a longer
              // word here the table and its translations became one name, and
              // a version of this page could not be read back.
              name: 'activities',
              type: 'array',
              // Postgres truncates identifiers at 63 characters, and the
              // generated name for this array's localized table is longer.
              dbName: 'calc_activity',
              labels: { singular: 'Delatnost', plural: 'Delatnosti' },
              admin: {
                components: { RowLabel: '@/payload/components/row-label#ValueRow' },
                description:
                  'Mesečna polazna osnovica po delatnosti. Uredba je ne objavljuje kao broj: ona daje koeficijent delatnosti u Prilogu 1, a osnovica se iz njega računa po formuli iz člana 4, sa prosečnom zaradom, brojem zaposlenih i brojem stanovnika opštine. Ovde upisujete iznos koji ste tako dobili, za opštinu koju kalkulator pretpostavlja.',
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
                  admin: {
                    description:
                      'Iznos u dinarima, mesečno. Nije koeficijent iz Priloga 1: koeficijent za 62.01 je 4,025, a osnovica je ono što iz njega izađe po formuli.',
                  },
                },
              ],
            },
          ],
        },
        {
          name: 'formation',
          type: 'group',
          label: 'Osnivanje firme',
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
              name: 'minimumCapital',
              type: 'number',
              label: 'Najmanji osnovni kapital',
              admin: { description: 'Zakon o privrednim društvima, član 145.' },
            },
          ],
        },
        {
          name: 'values',
          type: 'array',
          label: 'Ostale vrednosti za ovu godinu',
          labels: { singular: 'Vrednost', plural: 'Vrednosti' },
          admin: {
            components: { RowLabel: '@/payload/components/row-label#ValueRow' },
            description:
              'Bilo koji godišnji broj koji nema svoje polje iznad: upišete mu ključ, naziv i iznos i on postoji, bez izmene koda. Kalkulator ga traži po ključu.',
          },
          fields: [
            {
              name: 'key',
              type: 'text',
              required: true,
              label: 'Ključ',
              admin: { description: 'Kratka oznaka bez razmaka, po kojoj ga kod traži.' },
            },
            { name: 'label', type: 'text', required: true, localized: true, label: 'Naziv' },
            {
              type: 'row',
              fields: [
                { name: 'value', type: 'number', required: true, label: 'Vrednost' },
                {
                  name: 'unit',
                  type: 'select',
                  label: 'Jedinica',
                  defaultValue: 'rsd',
                  options: [
                    { label: 'Dinara', value: 'rsd' },
                    { label: 'Evra', value: 'eur' },
                    { label: 'Procenata', value: 'percent' },
                    { label: 'Samo broj', value: 'number' },
                  ],
                },
                dayOnlyField({
                  name: 'validFrom',
                  label: 'Važi od',
                  admin: {
                    description:
                      'Samo kada se ovaj broj ne menja istog dana kada i cela godina. Neoporezivi iznosi, na primer, važe od 1. februara.',
                  },
                }),
              ],
            },
            {
              name: 'per',
              type: 'text',
              localized: true,
              label: 'Na šta se odnosi',
              admin: { description: '„mesečno”, „po detetu godišnje”. Stoji uz iznos na strani.' },
            },
            {
              name: 'note',
              type: 'text',
              label: 'Napomena',
              admin: {
                description:
                  'Propis iz kog je, ako želite da zapišete. Na strani koja prikazuje grupu stoji uz red.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'group',
                  type: 'text',
                  label: 'Grupa',
                  admin: {
                    description:
                      'Po njoj strana zna koje vrednosti da prikaže. „neoporezivo” je strana Neoporezivi iznosi.',
                  },
                },
                {
                  name: 'unread',
                  label: 'Iznos još nije potvrđen',
                  type: 'checkbox',
                  defaultValue: false,
                  admin: {
                    description: 'Dok je uključeno, uz iznos na strani piše „nepotvrđeno”.',
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
