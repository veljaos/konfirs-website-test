import type { Block } from 'payload';
import { anchorField, headingFields } from './shared';

/**
 * A process told week by week: the line of the LINIJA drawings, but built
 * from rows an editor writes rather than from a file a designer draws, so
 * adding a week is adding a row.
 */
export const ProcessLineBlock: Block = {
  slug: 'processLine',
  labels: { singular: 'Tok posla po nedeljama', plural: 'Tokovi posla po nedeljama' },
  fields: [
    ...headingFields(),
    {
      name: 'steps',
      type: 'array',
      label: 'Koraci',
      admin: {
        description:
          'Redom, kako se dešavaju. Linija se crta kroz onoliko tačaka koliko ima redova.',
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      minRows: 2,
      maxRows: 6,
      required: true,
      labels: { singular: 'Korak', plural: 'Koraci' },
      fields: [
        {
          name: 'when',
          type: 'text',
          localized: true,
          required: true,
          admin: { description: 'Nedelja 1, Nedelja 2 do 3, Prvi mesec.' },
        },
        { name: 'title', type: 'text', localized: true, required: true },
        {
          name: 'youGive',
          type: 'textarea',
          localized: true,
          label: 'Šta posetilac daje',
          admin: { description: 'Ostavite prazno ako u ovom koraku ne treba ništa od njega.' },
        },
        {
          name: 'weDo',
          type: 'textarea',
          localized: true,
          label: 'Šta Konfirs radi',
          required: true,
        },
      ],
    },
    {
      name: 'cost',
      type: 'textarea',
      localized: true,
      label: 'Koliko košta',
      admin: {
        description:
          'Raspon ako postoji, inače „po ponudi”. Stoji ispod koraka, da se ne traži po strani.',
      },
    },
    { name: 'note', type: 'textarea', localized: true },
    anchorField,
  ],
};
