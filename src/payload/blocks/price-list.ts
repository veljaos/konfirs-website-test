import type { Block } from 'payload';
import { anchorField, ctaField, headingFields, spacingField } from './shared';

/**
 * The only public price list on the platform: Liro Business Apps. Konfirs
 * work is priced per client after the questionnaire, so no other host has
 * one. A price that nobody has decided yet is simply empty, and the page
 * prints "Na upit" in its place: `[CENA]` was a note to ourselves and a
 * visitor should never have read it.
 */
export const PriceListBlock: Block = {
  slug: 'priceList',
  labels: { singular: 'Cenovnik', plural: 'Cenovnici' },
  fields: [
    ...headingFields(),
    {
      name: 'plans',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#PriceRow' },
      },
      minRows: 1,
      required: true,
      fields: [
        {
          name: 'key',
          type: 'text',
          required: true,
          admin: { description: 'Stalna oznaka, za ključ spiska. Nigde se ne prikazuje.' },
        },
        { name: 'name', type: 'text', localized: true, required: true },
        {
          name: 'price',
          type: 'text',
          localized: true,
          admin: {
            description:
              'Iznos. Ostavite prazno dok cena nije određena: strana tada piše „Na upit”.',
          },
        },
        {
          name: 'per',
          type: 'text',
          localized: true,
          admin: { description: 'RSD mesečno, po korisniku, i slično.' },
        },
        { name: 'note', type: 'textarea', localized: true },
        {
          name: 'features',
          type: 'array',
          admin: {
            components: { RowLabel: '@/payload/components/row-label#TextRow' },
          },
          fields: [{ name: 'text', type: 'text', localized: true, required: true }],
        },
        ctaField('cta', 'Dugme'),
        {
          name: 'description',
          type: 'text',
          localized: true,
          admin: { description: 'Jedna rečenica ispod naziva: za koga je paket.' },
        },
        {
          name: 'highlight',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description:
              'Preporučeni paket. Samo on ima puno dugme i oznaku; tri puna dugmeta jedno pored drugog ne govore ništa.',
          },
        },
        {
          name: 'badge',
          type: 'text',
          localized: true,
          admin: {
            condition: (_d, siblings) => siblings?.highlight === true,
            description: 'Šta piše na oznaci, na primer „Najčešći izbor”.',
          },
        },
      ],
    },
    {
      name: 'configurator',
      label: 'Ponudi i podešavanje paketa',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'Ispod paketa stoji mali alat u kome posetilac bira paket, dodatke i broj korisnika i dobija sažetak, pa upit sa tim izborom. Radi sa istim podacima kao tabela iznad.',
      },
    },
    {
      name: 'extras',
      type: 'group',
      fields: [
        { name: 'heading', type: 'text', localized: true },
        {
          name: 'items',
          type: 'array',
          admin: {
            components: { RowLabel: '@/payload/components/row-label#CardRow' },
          },
          fields: [
            { name: 'key', type: 'text', required: true },
            { name: 'label', type: 'text', localized: true, required: true },
            {
              name: 'description',
              type: 'text',
              localized: true,
              admin: { description: 'Jedna rečenica: šta ovaj dodatak radi.' },
            },
            {
              name: 'price',
              type: 'text',
              localized: true,
              admin: {
                description: 'Ostavite prazno dok cena nije određena: tabela tada piše „Na upit”.',
              },
            },
            {
              // One row per package, so the table under the packages can say
              // for each add-on whether it is already in the package, can be
              // switched on, or is not offered there at all.
              name: 'availability',
              type: 'array',
              label: 'Po paketima',
              admin: {
                description:
                  'Oznaka paketa iz spiska iznad, pa šta važi za njega. Paket koji ovde ne stoji čita se kao „nije dostupno”.',
                components: { RowLabel: '@/payload/components/row-label#PlanStateRow' },
              },
              fields: [
                {
                  name: 'plan',
                  type: 'text',
                  required: true,
                  admin: { description: 'Oznaka paketa: regular, pro, enterprise.' },
                },
                {
                  name: 'state',
                  type: 'select',
                  required: true,
                  defaultValue: 'available',
                  options: [
                    { label: 'Uključeno u paket', value: 'included' },
                    { label: 'Može da se doda', value: 'available' },
                    { label: 'Nije dostupno', value: 'no' },
                  ],
                },
              ],
            },
          ],
        },
        { name: 'note', type: 'textarea', localized: true },
      ],
    },
    { name: 'note', type: 'textarea', localized: true },
    spacingField,
    anchorField,
  ],
};
