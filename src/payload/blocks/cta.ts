import type { Block } from 'payload';
import { anchorField, ctaField, variantField } from './shared';

export const CtaBlock: Block = {
  slug: 'cta',
  labels: { singular: 'Action band', plural: 'Action bands' },
  fields: [
    variantField([
      { label: 'Full-width band', value: 'band' },
      { label: 'Boxed', value: 'boxed' },
      { label: 'One line', value: 'inline' },
    ]),
    { name: 'heading', type: 'text', localized: true, required: true },
    { name: 'text', type: 'textarea', localized: true },
    ctaField('primaryCta', 'Primary action', true),
    ctaField('secondaryCta', 'Secondary action'),
    anchorField,
  ],
};
