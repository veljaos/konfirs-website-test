import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

/**
 * Rule 4 of the acceptance list: proof with a company name sits next to every
 * decision point. A testimonial is only published with consent recorded.
 */
export const Proof: Block = {
  slug: 'proof',
  labels: { singular: 'Proof', plural: 'Proof sections' },
  fields: [
    variantField([
      { label: 'One quote', value: 'single' },
      { label: 'Grid', value: 'grid' },
      { label: 'Quote beside a logo', value: 'quoteWithLogo' },
    ]),
    ...headingFields({ intro: false }),
    {
      name: 'testimonials',
      type: 'relationship',
      relationTo: 'testimonials',
      hasMany: true,
      required: true,
      minRows: 1,
    },
    anchorField,
  ],
};
