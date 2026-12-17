import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

export const LogoStrip: Block = {
  slug: 'logoStrip',
  labels: { singular: 'Logotipi', plural: 'Trake sa logotipima' },
  fields: [
    variantField([
      { label: 'Jedan red, nepokretan', value: 'static' },
      { label: 'Mreža', value: 'grid' },
    ]),
    ...headingFields({ intro: false }),
    {
      name: 'logos',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      minRows: 1,
      maxRows: 24,
      required: true,
      labels: { singular: 'Logotip', plural: 'Logotipi' },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
      ],
    },
    anchorField,
  ],
};
