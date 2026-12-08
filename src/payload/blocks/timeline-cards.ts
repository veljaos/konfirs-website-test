import type { Block } from 'payload';
import { anchorField, assetField, headingFields } from './shared';

/**
 * A month, told as four cards: when it happens, who does it, and the screen
 * it happens on.
 */
export const TimelineCardsBlock: Block = {
  slug: 'timelineCards',
  labels: { singular: 'Timeline cards', plural: 'Timeline cards' },
  fields: [
    ...headingFields(),
    {
      name: 'items',
      type: 'array',
      minRows: 2,
      maxRows: 4,
      required: true,
      fields: [
        assetField(),
        {
          name: 'when',
          type: 'text',
          localized: true,
          admin: { description: 'Svaki dan, Tokom meseca, Do 15., Pred isplatu.' },
        },
        {
          name: 'who',
          type: 'text',
          localized: true,
          admin: { description: 'Who does it: Konfirs, or Vi, u Liro Business Apps.' },
        },
        {
          name: 'tone',
          type: 'select',
          defaultValue: 'us',
          options: [
            { label: 'We do it', value: 'us' },
            { label: 'The visitor does it', value: 'you' },
          ],
          admin: { description: 'The two steps the visitor takes are the ones that stand out.' },
        },
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
      ],
    },
    { name: 'note', type: 'textarea', localized: true },
    anchorField,
  ],
};
