import type { Block } from 'payload';
import { anchorField, headingFields, spacingField } from './shared';

/** Three numbered steps on a line that draws itself. */
export const StepLineBlock: Block = {
  slug: 'stepLine',
  labels: { singular: 'Niz koraka', plural: 'Nizovi koraka' },
  fields: [
    ...headingFields(),
    {
      name: 'items',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      minRows: 2,
      maxRows: 4,
      required: true,
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
      ],
    },
    anchorField,
    spacingField,
  ],
};
