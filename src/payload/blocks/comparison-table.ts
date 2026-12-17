import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

/**
 * A comparison is a claim about somebody else, so every row is written out by
 * hand and the note under the table says when it was last checked.
 */
export const ComparisonTable: Block = {
  slug: 'comparisonTable',
  labels: { singular: 'Comparison', plural: 'Comparisons' },
  fields: [
    variantField([
      { label: 'Mi i još jedan', value: 'twoColumn' },
      { label: 'Više njih', value: 'multiColumn' },
    ]),
    ...headingFields(),
    {
      name: 'columns',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      minRows: 2,
      maxRows: 5,
      required: true,
      labels: { singular: 'Column', plural: 'Columns' },
      fields: [
        { name: 'label', type: 'text', localized: true, required: true },
        { name: 'highlighted', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      name: 'rows',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
      },
      minRows: 1,
      required: true,
      labels: { singular: 'Red', plural: 'Redovi' },
      fields: [
        { name: 'label', type: 'text', localized: true, required: true },
        {
          name: 'cells',
          type: 'array',
          required: true,
          labels: { singular: 'Cell', plural: 'Cells' },
          fields: [
            { name: 'value', type: 'text', localized: true, required: true },
            {
              name: 'tone',
              type: 'select',
              defaultValue: 'neutral',
              options: [
                { label: 'Neutral', value: 'neutral' },
                { label: 'U našu korist', value: 'good' },
                { label: 'Protiv nas', value: 'bad' },
              ],
              admin: { description: 'Boja nikada nije jedini znak: uz nju stoji i reč.' },
            },
          ],
        },
      ],
    },
    {
      name: 'note',
      type: 'textarea',
      localized: true,
      admin: { description: 'Kada je provereno i prema kom njihovom paketu.' },
    },
    anchorField,
  ],
};
