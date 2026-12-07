import type { Block } from 'payload';
import { anchorField, ctaField, variantField } from './shared';

/**
 * The first screen. Rule 1 of the acceptance list: the heading answers the
 * visitor's question in its first sentence and there is exactly one primary
 * action. Rule 3: nothing here animates, and the largest element is static.
 */
export const Hero: Block = {
  slug: 'hero',
  labels: { singular: 'Hero', plural: 'Heroes' },
  fields: [
    variantField([
      { label: 'Text only', value: 'text' },
      { label: 'With an image', value: 'image' },
      { label: 'With a calculator', value: 'calculator' },
    ]),
    { name: 'eyebrow', type: 'text', localized: true },
    {
      name: 'heading',
      type: 'text',
      localized: true,
      required: true,
      admin: { description: 'One sentence that answers why the visitor came.' },
    },
    { name: 'lead', type: 'textarea', localized: true },
    ctaField('primaryCta', 'Primary action', true),
    ctaField('secondaryCta', 'Secondary action'),
    {
      name: 'proofLine',
      type: 'text',
      localized: true,
      admin: { description: 'One line of proof, with a name or a number in it.' },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: { condition: (_d, siblings) => siblings?.variant === 'image' },
    },
    {
      name: 'calculator',
      type: 'relationship',
      relationTo: 'calculators',
      admin: { condition: (_d, siblings) => siblings?.variant === 'calculator' },
    },
    anchorField,
  ],
};
