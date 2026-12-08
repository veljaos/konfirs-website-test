import type { Block } from 'payload';
import { anchorField, headingFields } from './shared';

/** Three numbered steps on a line that draws itself. */
export const StepLineBlock: Block = {
  slug: 'stepLine',
  labels: { singular: 'Step line', plural: 'Step lines' },
  fields: [
    ...headingFields(),
    {
      name: 'items',
      type: 'array',
      minRows: 2,
      maxRows: 4,
      required: true,
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
      ],
    },
    anchorField,
  ],
};
