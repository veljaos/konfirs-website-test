import type { Block } from 'payload';
import { anchorField, ctaField, headingFields, variantField } from './shared';

export const Steps: Block = {
  slug: 'steps',
  labels: { singular: 'Steps', plural: 'Step sections' },
  fields: [
    variantField([
      { label: 'Timeline', value: 'timeline' },
      { label: 'Numbered list', value: 'numbered' },
      { label: 'Across the page', value: 'horizontal' },
    ]),
    ...headingFields(),
    {
      name: 'items',
      type: 'array',
      minRows: 2,
      maxRows: 10,
      required: true,
      labels: { singular: 'Step', plural: 'Steps' },
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true, required: true },
        {
          name: 'duration',
          type: 'text',
          localized: true,
          admin: { description: 'How long this step takes, if it is known. "Dva radna dana".' },
        },
      ],
    },
    ctaField('cta', 'Action under the steps'),
    anchorField,
  ],
};
