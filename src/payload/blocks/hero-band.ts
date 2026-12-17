import type { Block } from 'payload';
import { anchorField, assetField, ctaField } from './shared';

/**
 * The top of a home page: the moving gradient in a skewed band, and the
 * question the visitor came with answered in the heading. One label, one
 * display heading, one lead, two buttons and one line of reassurance.
 */
export const HeroBandBlock: Block = {
  slug: 'heroBand',
  labels: { singular: 'Uvodna traka', plural: 'Uvodne trake' },
  fields: [
    {
      name: 'label',
      type: 'text',
      localized: true,
      admin: { description: 'Piše se kao rečenica, u boji naglaska. Ne velikim slovima.' },
    },
    {
      name: 'heading',
      type: 'textarea',
      localized: true,
      required: true,
      admin: { description: 'Jedna rečenica koja odgovara na ono zbog čega je posetilac došao.' },
    },
    { name: 'lead', type: 'textarea', localized: true },
    ctaField('primaryCta', 'Primary action'),
    ctaField('secondaryCta', 'Secondary action'),
    {
      name: 'reassurance',
      type: 'textarea',
      localized: true,
      admin: { description: 'Jedan red ispod dugmadi: koliko traje i šta sledi.' },
    },
    ...assetField('asset', 'Slika desno'),
    anchorField,
  ],
};
