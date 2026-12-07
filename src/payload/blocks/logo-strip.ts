import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

export const LogoStrip: Block = {
  slug: 'logoStrip',
  labels: { singular: 'Logos', plural: 'Logo strips' },
  fields: [
    variantField([
      { label: 'One row, still', value: 'static' },
      { label: 'Grid', value: 'grid' },
    ]),
    ...headingFields({ intro: false }),
    {
      name: 'logos',
      type: 'array',
      minRows: 1,
      maxRows: 24,
      required: true,
      labels: { singular: 'Logo', plural: 'Logos' },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
      ],
    },
    anchorField,
  ],
};
