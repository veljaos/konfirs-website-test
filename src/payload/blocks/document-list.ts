import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

export const DocumentList: Block = {
  slug: 'documentList',
  labels: { singular: 'Documents', plural: 'Document lists' },
  fields: [
    variantField([
      { label: 'List', value: 'list' },
      { label: 'Cards', value: 'cards' },
    ]),
    ...headingFields(),
    {
      name: 'source',
      type: 'select',
      defaultValue: 'manual',
      options: [
        { label: 'The documents I pick', value: 'manual' },
        { label: 'Everything in a category', value: 'category' },
      ],
    },
    {
      name: 'documents',
      type: 'relationship',
      relationTo: 'documents',
      hasMany: true,
      admin: { condition: (_d, siblings) => siblings?.source !== 'category' },
    },
    {
      name: 'category',
      type: 'text',
      admin: { condition: (_d, siblings) => siblings?.source === 'category' },
    },
    { name: 'limit', type: 'number', defaultValue: 12, min: 1, max: 50 },
    anchorField,
  ],
};
