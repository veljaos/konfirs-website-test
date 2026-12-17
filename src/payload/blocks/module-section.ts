import type { Block } from 'payload';
import { anchorField, assetField } from './shared';

/**
 * One module of Liro Business Apps: a label, a heading, a short paragraph, a
 * few ticked lines, and the screen beside them. The screen changes sides
 * down the page so the eye keeps moving.
 */
export const ModuleSectionBlock: Block = {
  slug: 'moduleSection',
  labels: { singular: 'Celina', plural: 'Celine' },
  fields: [
    { name: 'label', type: 'text', localized: true },
    { name: 'heading', type: 'textarea', localized: true, required: true },
    { name: 'lead', type: 'textarea', localized: true },
    {
      name: 'badge',
      type: 'text',
      localized: true,
      admin: { description: 'Kratka reč pored naslova, na primer „uskoro”.' },
    },
    {
      name: 'bullets',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
      },
      fields: [{ name: 'text', type: 'text', localized: true, required: true }],
    },
    ...assetField('asset', 'Glavni ekran'),
    ...assetField('secondAsset', 'Drugi ekran, ako ga celina ima'),
    ...assetField('thirdAsset', 'Treći ekran, ako ga celina ima'),
    {
      name: 'side',
      type: 'select',
      defaultValue: 'right',
      options: [
        { label: 'Ekran desno', value: 'right' },
        { label: 'Ekran levo', value: 'left' },
      ],
    },
    anchorField,
  ],
};
