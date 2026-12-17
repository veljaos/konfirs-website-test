import type { Block } from 'payload';
import { anchorField, ctaField, headingFields } from './shared';

/** A heading and an action on one side, numbered factors on the other. */
export const FactorListBlock: Block = {
  slug: 'factorList',
  labels: { singular: 'Spisak činilaca', plural: 'Spiskovi činilaca' },
  fields: [
    ...headingFields(),
    ctaField('cta', 'Action'),
    { name: 'listHeading', type: 'text', localized: true },
    {
      name: 'items',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      minRows: 2,
      required: true,
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
      ],
    },
    anchorField,
  ],
};
