import type { Block } from 'payload';
import { anchorField, variantField } from './shared';

export const RichTextBlock: Block = {
  slug: 'richText',
  labels: { singular: 'Text', plural: 'Text sections' },
  fields: [
    variantField([
      { label: 'Reading width', value: 'default' },
      { label: 'Narrow', value: 'narrow' },
      { label: 'Set apart', value: 'callout' },
    ]),
    { name: 'heading', type: 'text', localized: true },
    { name: 'content', type: 'richText', localized: true, required: true },
    anchorField,
  ],
};
