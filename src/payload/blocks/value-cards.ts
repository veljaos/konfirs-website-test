import type { Block } from 'payload';
import { anchorField, assetField, ctaField, headingFields, spacingField } from './shared';

/** Two to six cards, each with a picture above its title. */
export const ValueCardsBlock: Block = {
  slug: 'valueCards',
  labels: { singular: 'Kartice sa vrednostima', plural: 'Kartice sa vrednostima' },
  fields: [
    ...headingFields(),
    {
      name: 'columns',
      type: 'select',
      defaultValue: '3',
      options: [
        { label: 'Dve', value: '2' },
        { label: 'Tri', value: '3' },
        { label: 'Četiri', value: '4' },
      ],
    },
    {
      name: 'items',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      minRows: 2,
      maxRows: 6,
      required: true,
      fields: [
        ...assetField(),
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
        // A topic that continues somewhere leads there from the card itself.
        ctaField('link', 'Kuda vodi ova kartica, ako nekuda vodi'),
      ],
    },
    { name: 'note', type: 'textarea', localized: true },
    ctaField('cta', 'Veza pored naslova, na primer ka celom rečniku'),
    anchorField,
    spacingField,
  ],
};
