import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

export const CalculatorBlock: Block = {
  slug: 'calculator',
  labels: { singular: 'Calculator', plural: 'Calculators' },
  fields: [
    variantField([
      { label: 'On the page', value: 'embedded' },
      { label: 'A card that links to it', value: 'linked' },
    ]),
    ...headingFields({ eyebrow: false }),
    { name: 'calculator', type: 'relationship', relationTo: 'calculators', required: true },
    anchorField,
  ],
};
