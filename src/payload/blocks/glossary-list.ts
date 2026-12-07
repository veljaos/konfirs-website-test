import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

export const GlossaryList: Block = {
  slug: 'glossaryList',
  labels: { singular: 'Glossary', plural: 'Glossary lists' },
  fields: [
    variantField([
      { label: 'By letter', value: 'alphabet' },
      { label: 'Compact list', value: 'compact' },
    ]),
    ...headingFields(),
    {
      name: 'limit',
      type: 'number',
      defaultValue: 0,
      admin: { description: '0 means all of them.' },
    },
    anchorField,
  ],
};
