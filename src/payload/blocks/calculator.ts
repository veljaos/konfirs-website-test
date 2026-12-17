import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

export const CalculatorBlock: Block = {
  slug: 'calculator',
  labels: { singular: 'Calculator', plural: 'Calculators' },
  fields: [
    variantField([
      { label: 'Na strani', value: 'embedded' },
      { label: 'Kartica sa vezom ka njemu', value: 'linked' },
    ]),
    ...headingFields({ eyebrow: false }),
    { name: 'calculator', type: 'relationship', relationTo: 'calculators', required: true },
    anchorField,
  ],
};
