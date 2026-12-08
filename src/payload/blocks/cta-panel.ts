import type { Block } from 'payload';
import { anchorField, ctaField } from './shared';

/**
 * The closing panel: the gradient again, once, in a rounded box, with one
 * action. At most one gradient per screen, so a page that opens with the
 * band closes with this and nothing in between.
 */
export const CtaPanelBlock: Block = {
  slug: 'ctaPanel',
  labels: { singular: 'Closing panel', plural: 'Closing panels' },
  fields: [
    { name: 'heading', type: 'textarea', localized: true, required: true },
    { name: 'lead', type: 'textarea', localized: true },
    ctaField('cta', 'Action', true),
    anchorField,
  ],
};
