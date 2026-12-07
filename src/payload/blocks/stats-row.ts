import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

export const StatsRow: Block = {
  slug: 'statsRow',
  labels: { singular: 'Numbers', plural: 'Number rows' },
  fields: [
    variantField([
      { label: 'Three', value: 'three' },
      { label: 'Four', value: 'four' },
      { label: 'One line', value: 'inline' },
    ]),
    ...headingFields({ intro: false }),
    {
      name: 'stats',
      type: 'array',
      minRows: 2,
      maxRows: 4,
      required: true,
      labels: { singular: 'Number', plural: 'Numbers' },
      fields: [
        { name: 'value', type: 'text', localized: true, required: true },
        { name: 'label', type: 'text', localized: true, required: true },
        { name: 'note', type: 'text', localized: true },
      ],
    },
    anchorField,
  ],
};
