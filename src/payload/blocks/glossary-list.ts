import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

export const GlossaryList: Block = {
  slug: 'glossaryList',
  labels: { singular: 'Rečnik pojmova', plural: 'Spiskovi pojmova' },
  fields: [
    variantField([
      { label: 'Po slovu', value: 'alphabet' },
      { label: 'Zbijen spisak', value: 'compact' },
    ]),
    ...headingFields(),
    {
      name: 'limit',
      type: 'number',
      defaultValue: 0,
      admin: { description: 'Nula znači sve.' },
    },
    anchorField,
  ],
};
