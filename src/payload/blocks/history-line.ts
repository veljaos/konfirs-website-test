import type { Block } from 'payload';
import { anchorField, headingFields, spacingField } from './shared';

/**
 * A history: a year, what happened, and two sentences about it.
 *
 * It is a line down the page that draws itself as the reader scrolls past,
 * which is the one animation a history earns: the line is the time. It
 * respects `prefers-reduced-motion`, so a reader who has asked for less
 * movement is given the finished line.
 */
export const HistoryLineBlock: Block = {
  slug: 'historyLine',
  labels: { singular: 'Istorijat', plural: 'Istorijati' },
  fields: [
    ...headingFields(),
    {
      name: 'entries',
      label: 'Godine',
      type: 'array',
      admin: {
        description: 'Od najstarije do najnovije. Redosled ovde je redosled na strani.',
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      fields: [
        {
          name: 'when',
          label: 'Godina',
          type: 'text',
          required: true,
          admin: { description: 'Na primer 2019, ili „2019. do 2021.”' },
        },
        { name: 'title', label: 'Šta se desilo', type: 'text', localized: true, required: true },
        { name: 'text', label: 'Dve rečenice', type: 'textarea', localized: true },
        {
          name: 'picture',
          label: 'Slika',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Nije obavezna.' },
        },
      ],
    },
    spacingField,
    anchorField,
  ],
};
