import type { Block } from 'payload';
import { anchorField, ctaField, headingFields } from './shared';

/**
 * The only public price list on the platform: Liro Business Apps. Konfirs
 * work is priced per client after the questionnaire, so no other host has
 * one. Prices are left as `[CENA]` until Veljko types them in.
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
          admin: { description: 'Iznos, ili [CENA] dok nije određen.' },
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
        ctaField('cta', 'Action'),
        { name: 'highlight', type: 'checkbox', defaultValue: false },
      ],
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
            { name: 'price', type: 'text', localized: true },
          ],
        },
        { name: 'note', type: 'textarea', localized: true },
      ],
    },
    { name: 'note', type: 'textarea', localized: true },
    anchorField,
  ],
};
