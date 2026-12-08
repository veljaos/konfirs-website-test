import type { Block } from 'payload';
import { anchorField, ctaField, headingFields } from './shared';

/**
 * The only public price list on the platform: Liro Business Apps. Konfirs
 * work is priced per client after the questionnaire, so no other host has
 * one. Prices are left as `[CENA]` until Veljko types them in.
 */
export const PriceListBlock: Block = {
  slug: 'priceList',
  labels: { singular: 'Price list', plural: 'Price lists' },
  fields: [
    ...headingFields(),
    {
      name: 'plans',
      type: 'array',
      minRows: 1,
      required: true,
      fields: [
        {
          name: 'key',
          type: 'text',
          required: true,
          admin: { description: 'A stable id, for the list key. Never shown.' },
        },
        { name: 'name', type: 'text', localized: true, required: true },
        {
          name: 'price',
          type: 'text',
          localized: true,
          admin: { description: 'The amount, or [CENA] while it is not decided.' },
        },
        {
          name: 'per',
          type: 'text',
          localized: true,
          admin: { description: 'RSD mesečno, po korisniku, and so on.' },
        },
        { name: 'note', type: 'textarea', localized: true },
        {
          name: 'features',
          type: 'array',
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
