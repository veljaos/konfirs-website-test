import type { GlobalConfig } from 'payload';
import { logGlobalChanges } from '../hooks/settings-log';
import { anyone, editorOrAdmin } from '../access';
import { dayOnlyField } from '../fields/day';

/**
 * The figures of the late-interest and severance calculators.
 *
 * Not in "Vrednosti za kalkulatore": a row there is a year, and these move
 * on days of their own. Every table only grows. An old rate is what an old
 * debt is computed on.
 */
export const StatutoryFigures: GlobalConfig = {
  slug: 'statutoryFigures',
  hooks: { afterChange: [logGlobalChanges('statutoryFigures')] },
  label: 'Kamata i otpremnina',
  admin: {
    group: 'Podešavanja',
    description:
      'Brojevi za kalkulatore zatezne kamate i otpremnine. Stari redovi se ne brišu: po njima se računa dug iz tog vremena.',
  },
  access: { read: anyone, update: editorOrAdmin },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Zatezna kamata',
          fields: [
            {
              name: 'interestConfirmed',
              label: 'Brojevi za kamatu potvrđeni',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description: 'Dok nije označeno, kalkulator piše da parametri nisu potvrđeni.',
              },
            },
            {
              name: 'referenceRates',
              label: 'Referentna stopa NBS',
              type: 'array',
              labels: { singular: 'Stopa', plural: 'Stope' },
              admin: {
                initCollapsed: true,
                components: { RowLabel: '@/payload/components/row-label#RateRow' },
                description:
                  'Jedan red za svaku promenu, sa danom kada je Izvršni odbor NBS doneo odluku. Od koga dana važi za koju vrstu duga, kalkulator računa sam. Izvor: nbs.rs, saopštenja sa sednica.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    dayOnlyField({ name: 'from', required: true, label: 'Dan odluke' }),
                    {
                      name: 'rate',
                      label: 'Stopa, %',
                      type: 'number',
                      required: true,
                      min: 0,
                      max: 100,
                    },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'marginDebt',
                  label: 'Dodatak za dug firmi ili osobi',
                  type: 'number',
                  required: true,
                  defaultValue: 8,
                  admin: {
                    description:
                      'Procentni poeni na referentnu stopu. Zakon o zateznoj kamati. Nova stopa važi od dana posle odluke.',
                  },
                },
                {
                  name: 'marginPublic',
                  label: 'Dodatak za porez i doprinose',
                  type: 'number',
                  required: true,
                  defaultValue: 10,
                  admin: {
                    description:
                      'Procentni poeni na referentnu stopu. Zakon o poreskom postupku i poreskoj administraciji, član 75. Nova stopa važi od dana odluke.',
                  },
                },
              ],
            },
            {
              name: 'meetings',
              label: 'Sednice NBS',
              type: 'array',
              labels: { singular: 'Sednica', plural: 'Sednice' },
              admin: {
                components: { RowLabel: '@/payload/components/row-label#MeetingRow' },
                description:
                  'NBS ne daje referentnu stopu kroz svoj servis, pa je upisuje čovek. Na dan sednice početna strana admina podseća da se proveri.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    dayOnlyField({ name: 'day', required: true, label: 'Dan sednice' }),
                    {
                      name: 'checked',
                      label: 'Provereno',
                      type: 'checkbox',
                      defaultValue: false,
                      admin: {
                        description:
                          'Označite kad pogledate odluku, i ako je stopa ostala ista. Ako je promenjena, prvo upišite nov red iznad.',
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Otpremnina',
          fields: [
            {
              name: 'severanceConfirmed',
              label: 'Brojevi za otpremninu potvrđeni',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description: 'Dok nije označeno, kalkulator piše da parametri nisu potvrđeni.',
              },
            },
            {
              name: 'averageWages',
              label: 'Prosečna zarada u Srbiji',
              type: 'array',
              labels: { singular: 'Mesec', plural: 'Meseci' },
              admin: {
                components: { RowLabel: '@/payload/components/row-label#WageRow' },
                description:
                  'Jedan red za svaki mesec koji objavi RZS, oko 25. u mesecu. Kalkulator uzima najnoviji.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    dayOnlyField({
                      name: 'month',
                      label: 'Mesec',
                      required: true,
                      admin: {
                        description: 'Bilo koji dan u mesecu na koji se zarada odnosi.',
                        date: { displayFormat: 'MM.yyyy.' },
                      },
                    }),
                    {
                      name: 'gross',
                      label: 'Bruto, RSD',
                      type: 'number',
                      required: true,
                      min: 1,
                    },
                    { name: 'net', type: 'number', required: true, min: 1, label: 'Neto, RSD' },
                  ],
                },
                {
                  name: 'source',
                  label: 'Izvor',
                  type: 'text',
                  required: true,
                  admin: { description: 'Broj saopštenja RZS i broj Službenog glasnika.' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'redundancyDivisor',
                  label: 'Tehnološki višak: deo zarade',
                  type: 'number',
                  required: true,
                  min: 1,
                  defaultValue: 3,
                  admin: {
                    description:
                      'Za svaku punu godinu zarada se deli ovim brojem: 3 znači trećina. Zakon o radu, član 158.',
                  },
                },
                {
                  name: 'retirementWages',
                  label: 'Penzija: broj prosečnih zarada',
                  type: 'number',
                  required: true,
                  min: 0,
                  defaultValue: 2,
                  admin: { description: 'Zakon o radu, član 119.' },
                },
              ],
            },
            {
              name: 'severanceViews',
              label: 'Dva stava o osnovici',
              type: 'group',
              admin: {
                description:
                  'Deo koji se otvara ispod rezultata. Prikazuje se kada je proveren bar jedan izvor za bruto i bar jedan za neto.',
              },
              fields: [
                { name: 'heading', label: 'Naslov', type: 'text', localized: true },
                {
                  name: 'sources',
                  label: 'Izvori',
                  type: 'array',
                  labels: { singular: 'Izvor', plural: 'Izvori' },
                  admin: { components: { RowLabel: '@/payload/components/row-label#ViewRow' } },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'side',
                          label: 'Stav',
                          type: 'select',
                          required: true,
                          options: [
                            { label: 'Bruto', value: 'gross' },
                            { label: 'Neto', value: 'net' },
                          ],
                        },
                        {
                          name: 'checked',
                          label: 'Provereno na izvoru',
                          type: 'checkbox',
                          defaultValue: false,
                          admin: { description: 'Bez ovoga se izvor ne vidi na sajtu.' },
                        },
                      ],
                    },
                    {
                      name: 'title',
                      label: 'Ko i pod kojim brojem',
                      type: 'text',
                      required: true,
                      localized: true,
                    },
                    {
                      name: 'text',
                      label: 'Šta tačno piše',
                      type: 'textarea',
                      localized: true,
                      admin: { description: 'Jedna rečenica. Samo ono što je odlučeno.' },
                    },
                    { name: 'url', label: 'Adresa izvora', type: 'text' },
                    {
                      name: 'note',
                      label: 'Beleška za Vas',
                      type: 'textarea',
                      admin: { description: 'Ne vidi se na sajtu.' },
                    },
                  ],
                },
                { name: 'closing', label: 'Završna rečenica', type: 'textarea', localized: true },
              ],
            },
          ],
        },
      ],
    },
  ],
};
