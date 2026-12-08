import type { Block } from 'payload';
import { anchorField, assetField, ctaField } from './shared';

/**
 * The one dark band a light page is allowed: the Liro section on the Konfirs
 * home page. It takes the Liro colours for itself and leaves the page light.
 */
export const ProductBandBlock: Block = {
  slug: 'productBand',
  labels: { singular: 'Product band', plural: 'Product bands' },
  fields: [
    { name: 'wordmark', type: 'checkbox', defaultValue: true, label: 'Show the Liro lockup' },
    { name: 'heading', type: 'textarea', localized: true, required: true },
    { name: 'lead', type: 'textarea', localized: true },
    ctaField('cta', 'Action'),
    assetField('asset', 'Screen'),
    anchorField,
  ],
};
