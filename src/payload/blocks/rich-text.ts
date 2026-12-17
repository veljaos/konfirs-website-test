import type { Block } from 'payload';
import { anchorField, variantField } from './shared';

export const RichTextBlock: Block = {
  slug: 'richText',
  labels: { singular: 'Tekst', plural: 'Odeljci sa tekstom' },
  fields: [
    variantField([
      { label: 'Širina za čitanje', value: 'default' },
      { label: 'Uska kolona', value: 'narrow' },
      { label: 'Izdvojeno', value: 'callout' },
    ]),
    { name: 'heading', type: 'text', localized: true },
    { name: 'content', type: 'richText', localized: true, required: true },
    anchorField,
  ],
};
