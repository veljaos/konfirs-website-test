import type { Block } from 'payload';
import { anchorField, ctaField } from './shared';

/**
 * A quiet banner: one sentence and one link, in a tinted strip.
 *
 * For the thing a page has to say that is neither a section nor a footnote.
 * The first use is on the Liro pricing page: that a Konfirs bookkeeping
 * client has Liro Business Apps as part of the service was a clause at the
 * end of the add-ons note, where it read as small print about a different
 * product. It is one of the better reasons to read the page, so it is on
 * the page.
 *
 * It carries no heading on purpose. A heading would make it a section, and a
 * section is the thing it is deliberately not.
 */
export const QuietBannerBlock: Block = {
  slug: 'quietBanner',
  labels: { singular: 'Tiha traka', plural: 'Tihe trake' },
  fields: [
    { name: 'text', type: 'textarea', localized: true, required: true },
    ctaField('cta', 'Veza', false),
    anchorField,
  ],
};
