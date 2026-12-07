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
      { label: 'Us and one other', value: 'twoColumn' },
      { label: 'Several', value: 'multiColumn' },
    ]),
    ...headingFields(),
    {
      name: 'columns',
      type: 'array',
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
      minRows: 1,
      required: true,
      labels: { singular: 'Row', plural: 'Rows' },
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
                { label: 'In our favour', value: 'good' },
                { label: 'Against us', value: 'bad' },
              ],
              admin: { description: 'Colour is never the only signal; a word is shown too.' },
            },
          ],
        },
      ],
    },
    {
      name: 'note',
      type: 'textarea',
      localized: true,
      admin: { description: 'When this was checked, and against which plan of theirs.' },
    },
    anchorField,
  ],
};
