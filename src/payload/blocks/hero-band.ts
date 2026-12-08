import type { Block } from 'payload';
import { anchorField, assetField, ctaField } from './shared';

/**
 * The top of a home page: the moving gradient in a skewed band, and the
 * question the visitor came with answered in the heading. One label, one
 * display heading, one lead, two buttons and one line of reassurance.
 */
export const HeroBandBlock: Block = {
  slug: 'heroBand',
  labels: { singular: 'Hero band', plural: 'Hero bands' },
  fields: [
    {
      name: 'label',
      type: 'text',
      localized: true,
      admin: { description: 'Sentence case, in the accent colour. Not an uppercase eyebrow.' },
    },
    {
      name: 'heading',
      type: 'textarea',
      localized: true,
      required: true,
      admin: { description: 'One sentence that answers why the visitor came.' },
    },
    { name: 'lead', type: 'textarea', localized: true },
    ctaField('primaryCta', 'Primary action'),
    ctaField('secondaryCta', 'Secondary action'),
    {
      name: 'reassurance',
      type: 'textarea',
      localized: true,
      admin: { description: 'One line under the buttons: how long it takes, what happens next.' },
    },
    assetField('asset', 'Picture on the right'),
    anchorField,
  ],
};
