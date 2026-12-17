import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

/**
 * Rule 4 of the acceptance list: proof with a company name sits next to every
 * decision point. A testimonial is only published with consent recorded.
 */
export const Proof: Block = {
  slug: 'proof',
  labels: { singular: 'Potvrda iz prakse', plural: 'Odeljci sa potvrdom iz prakse' },
  fields: [
    variantField([
      { label: 'Jedna izjava', value: 'single' },
      { label: 'Mreža', value: 'grid' },
      { label: 'Izjava pored logotipa', value: 'quoteWithLogo' },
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
