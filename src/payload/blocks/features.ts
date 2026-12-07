import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

export const Features: Block = {
  slug: 'features',
  labels: { singular: 'What it does', plural: 'What it does' },
  fields: [
    variantField([
      { label: 'Grid', value: 'grid' },
      { label: 'List', value: 'list' },
      { label: 'Two columns', value: 'twoColumn' },
    ]),
    ...headingFields(),
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      maxRows: 12,
      required: true,
      labels: { singular: 'Item', plural: 'Items' },
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true, required: true },
        {
          name: 'icon',
          type: 'select',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Check', value: 'check' },
            { label: 'Document', value: 'file' },
            { label: 'Calendar', value: 'calendar' },
            { label: 'Calculator', value: 'calculator' },
            { label: 'Shield', value: 'shield' },
            { label: 'Chart', value: 'chart' },
            { label: 'Mail', value: 'mail' },
            { label: 'Clock', value: 'clock' },
            { label: 'Users', value: 'users' },
          ],
          defaultValue: 'none',
        },
      ],
    },
    anchorField,
  ],
};
