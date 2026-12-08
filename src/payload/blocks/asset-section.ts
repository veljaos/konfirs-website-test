import type { Block } from 'payload';
import { anchorField, assetField, ctaField, headingFields } from './shared';

/** Words on one side, one picture on the other. */
export const AssetSectionBlock: Block = {
  slug: 'assetSection',
  labels: { singular: 'Picture and words', plural: 'Pictures and words' },
  fields: [
    ...headingFields(),
    assetField(),
    ctaField('cta', 'Action'),
    {
      name: 'bullets',
      type: 'array',
      fields: [{ name: 'text', type: 'text', localized: true, required: true }],
    },
    {
      name: 'side',
      type: 'select',
      defaultValue: 'right',
      options: [
        { label: 'Picture on the right', value: 'right' },
        { label: 'Picture on the left', value: 'left' },
      ],
    },
    anchorField,
  ],
};
