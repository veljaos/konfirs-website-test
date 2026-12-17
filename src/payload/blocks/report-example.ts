import type { Block } from 'payload';
import { anchorField, assetField, headingFields } from './shared';

/**
 * The Insights home page leads with the report itself, then shows the two
 * places it can be read. Each card's button reads its address from a field
 * here; while the field is empty the button is not rendered at all, because
 * the demos come after Liro Core.
 */
export const ReportExampleBlock: Block = {
  slug: 'reportExample',
  labels: { singular: 'Primer izveštaja', plural: 'Primeri izveštaja' },
  fields: [
    ...headingFields(),
    ...assetField('asset', 'Sam izveštaj'),
    {
      name: 'cards',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      minRows: 1,
      maxRows: 2,
      fields: [
        { name: 'key', type: 'text', required: true },
        ...assetField(),
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
        { name: 'forWhom', type: 'textarea', localized: true },
        { name: 'ctaLabel', type: 'text', localized: true },
        {
          name: 'demoUrl',
          type: 'text',
          admin: {
            description: 'Adresa javnog prikaza. Dok je prazna, dugme se uopšte ne prikazuje.',
          },
        },
      ],
    },
    anchorField,
  ],
};
