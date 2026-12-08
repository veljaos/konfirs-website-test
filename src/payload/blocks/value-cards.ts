import type { Block } from 'payload';
import { anchorField, assetField, ctaField, headingFields } from './shared';

/** Two to four cards, each with a picture above its title. */
export const ValueCardsBlock: Block = {
  slug: 'valueCards',
  labels: { singular: 'Value cards', plural: 'Value cards' },
  fields: [
    ...headingFields(),
    {
      name: 'columns',
      type: 'select',
      defaultValue: '3',
      options: [
        { label: 'Two', value: '2' },
        { label: 'Three', value: '3' },
        { label: 'Four', value: '4' },
      ],
    },
    {
      name: 'items',
      type: 'array',
      minRows: 2,
      maxRows: 4,
      required: true,
      fields: [
        assetField(),
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
      ],
    },
    { name: 'note', type: 'textarea', localized: true },
    ctaField('cta', 'A link beside the heading, such as the whole glossary'),
    anchorField,
  ],
};
