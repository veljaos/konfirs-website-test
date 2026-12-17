import type { Block } from 'payload';
import { anchorField, assetField, ctaField, headingFields } from './shared';

/** Words on one side, one picture on the other. */
export const AssetSectionBlock: Block = {
  slug: 'assetSection',
  labels: { singular: 'Slika i tekst', plural: 'Slike i tekst' },
  fields: [
    ...headingFields(),
    ...assetField(),
    ctaField('cta', 'Action'),
    {
      name: 'bullets',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
      },
      fields: [{ name: 'text', type: 'text', localized: true, required: true }],
    },
    {
      name: 'side',
      type: 'select',
      defaultValue: 'right',
      options: [
        { label: 'Slika desno', value: 'right' },
        { label: 'Slika levo', value: 'left' },
      ],
    },
    anchorField,
  ],
};
