import type { Block } from 'payload';
import { anchorField, ctaField, headingFields, variantField } from './shared';

/**
 * Rule 2 of the acceptance list: a price or a price range is one click from
 * any service page, so this block carries real numbers, not "contact us".
 * Rule 10: no preselected add-ons and no invented urgency.
 */
export const Pricing: Block = {
  slug: 'pricing',
  labels: { singular: 'Prices', plural: 'Price sections' },
  fields: [
    variantField([
      { label: 'Three columns', value: 'columns' },
      { label: 'Comparison', value: 'comparison' },
    ]),
    ...headingFields(),
    {
      name: 'plans',
      type: 'array',
      minRows: 1,
      maxRows: 4,
      required: true,
      labels: { singular: 'Plan', plural: 'Plans' },
      fields: [
        { name: 'name', type: 'text', localized: true, required: true },
        {
          type: 'row',
          fields: [
            {
              name: 'price',
              type: 'text',
              localized: true,
              required: true,
              admin: {
                width: '50%',
                description: 'The number with its currency, or "Po dogovoru".',
              },
            },
            {
              name: 'period',
              type: 'text',
              localized: true,
              admin: { width: '50%', description: '"mesečno", "godišnje", "jednokratno".' },
            },
          ],
        },
        { name: 'description', type: 'textarea', localized: true },
        {
          name: 'includes',
          type: 'array',
          labels: { singular: 'Included', plural: 'Included' },
          fields: [{ name: 'item', type: 'text', localized: true, required: true }],
        },
        {
          name: 'excludes',
          type: 'array',
          labels: { singular: 'Not included', plural: 'Not included' },
          fields: [{ name: 'item', type: 'text', localized: true, required: true }],
        },
        ctaField('cta', 'Action'),
        {
          type: 'row',
          fields: [
            { name: 'highlighted', type: 'checkbox', defaultValue: false, admin: { width: '50%' } },
            {
              name: 'mostChosen',
              type: 'checkbox',
              defaultValue: false,
              label: 'Mark as most chosen',
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },
    {
      name: 'note',
      type: 'textarea',
      localized: true,
      admin: { description: 'What the prices do not cover. Say it here, not in small print.' },
    },
    {
      name: 'faq',
      type: 'array',
      labels: { singular: 'Question', plural: 'Questions' },
      fields: [
        { name: 'question', type: 'text', localized: true, required: true },
        { name: 'answer', type: 'textarea', localized: true, required: true },
      ],
    },
    anchorField,
  ],
};
