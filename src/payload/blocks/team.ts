import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

export const Team: Block = {
  slug: 'team',
  labels: { singular: 'People', plural: 'People sections' },
  fields: [
    variantField([
      { label: 'Cards', value: 'cards' },
      { label: 'List', value: 'list' },
    ]),
    ...headingFields(),
    {
      name: 'people',
      type: 'relationship',
      relationTo: 'authors',
      hasMany: true,
      required: true,
      minRows: 1,
    },
    anchorField,
  ],
};
