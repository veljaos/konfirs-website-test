import type { Block } from 'payload';
import { anchorField, assetField, headingFields } from './shared';

/**
 * A month, told as four cards: when it happens, who does it, and the screen
 * it happens on.
 */
export const TimelineCardsBlock: Block = {
  slug: 'timelineCards',
  labels: { singular: 'Kartice redosleda', plural: 'Kartice redosleda' },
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
        ...assetField(),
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
          admin: { description: 'Ko to radi: Konfirs, ili Vi, u Liro Business Apps.' },
        },
        {
          name: 'tone',
          type: 'select',
          defaultValue: 'us',
          options: [
            { label: 'Mi radimo', value: 'us' },
            { label: 'Posetilac radi', value: 'you' },
          ],
          admin: { description: 'Dva koraka koja posetilac radi su ona koja se ističu.' },
        },
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
      ],
    },
    { name: 'note', type: 'textarea', localized: true },
    anchorField,
  ],
};
