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
      // Not `source`: that name is a localized text field on the knowledge
      // base, and the transliteration's never-converted list is keyed by
      // field name. Two fields of one name cannot have opposite answers.
      name: 'chooseBy',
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
      admin: { condition: (_d, siblings) => siblings?.chooseBy !== 'category' },
    },
    {
      name: 'category',
      type: 'text',
      admin: { condition: (_d, siblings) => siblings?.chooseBy === 'category' },
    },
    { name: 'limit', type: 'number', defaultValue: 12, min: 1, max: 50 },
    anchorField,
  ],
};
