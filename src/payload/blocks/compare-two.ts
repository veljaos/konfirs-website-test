import type { Block } from 'payload';
import { anchorField, headingFields } from './shared';

/**
 * The same figures twice: the statement as it arrives, and the same thing
 * written for the person who has to decide something.
 */
export const CompareTwoBlock: Block = {
  slug: 'compareTwo',
  labels: { singular: 'Two columns', plural: 'Two columns' },
  fields: [
    ...headingFields(),
    {
      name: 'left',
      type: 'group',
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        {
          name: 'rows',
          type: 'array',
          admin: {
            components: { RowLabel: '@/payload/components/row-label#TextRow' },
          },
          fields: [
            { name: 'key', type: 'text', required: true },
            { name: 'label', type: 'text', localized: true, required: true },
            { name: 'value', type: 'text', localized: true },
          ],
        },
      ],
    },
    {
      name: 'right',
      type: 'group',
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        {
          name: 'lines',
          type: 'array',
          admin: {
            components: { RowLabel: '@/payload/components/row-label#TextRow' },
          },
          fields: [
            { name: 'key', type: 'text', required: true },
            { name: 'text', type: 'text', localized: true, required: true },
          ],
        },
      ],
    },
    anchorField,
  ],
};
