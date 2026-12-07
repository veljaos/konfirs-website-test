import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

export const PostList: Block = {
  slug: 'postList',
  labels: { singular: 'Articles', plural: 'Article lists' },
  fields: [
    variantField([
      { label: 'The latest', value: 'latest' },
      { label: 'The ones I pick', value: 'featured' },
      { label: 'A series, in order', value: 'series' },
    ]),
    ...headingFields(),
    { name: 'count', type: 'number', defaultValue: 3, min: 1, max: 24 },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      admin: { condition: (_d, siblings) => siblings?.variant === 'latest' },
    },
    {
      name: 'posts',
      type: 'relationship',
      relationTo: 'posts',
      hasMany: true,
      admin: { condition: (_d, siblings) => siblings?.variant === 'featured' },
    },
    {
      name: 'series',
      type: 'relationship',
      relationTo: 'series',
      admin: { condition: (_d, siblings) => siblings?.variant === 'series' },
    },
    anchorField,
  ],
};
