import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

export const PostList: Block = {
  slug: 'postList',
  labels: { singular: 'Tekstovi', plural: 'Spiskovi tekstova' },
  fields: [
    variantField([
      { label: 'Najnovije', value: 'latest' },
      { label: 'One koje izaberem', value: 'featured' },
      { label: 'Serijal, redom', value: 'series' },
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
