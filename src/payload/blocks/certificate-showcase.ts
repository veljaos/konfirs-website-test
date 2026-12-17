import type { Block } from 'payload';
import { anchorField, headingFields } from './shared';

/**
 * The Sertifikat itself, shown as the thing the training leads to.
 *
 * The picture is the real document, drawn by the same code that draws the
 * ones that are issued, with an obviously fake signature on it. Not a
 * mock-up: a mock-up of a document is a promise about a document.
 */
export const CertificateShowcaseBlock: Block = {
  slug: 'certificateShowcase',
  labels: { singular: 'Sertifikat kao nagrada', plural: 'Sertifikat kao nagrada' },
  fields: [
    ...headingFields(),
    {
      name: 'points',
      label: 'Šta sve ide uz njega',
      type: 'array',
      labels: { singular: 'Stavka', plural: 'Stavke' },
      minRows: 1,
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
      ],
      admin: { components: { RowLabel: '@/payload/components/row-label#CardRow' } },
    },
    { name: 'note', type: 'textarea', localized: true },
    anchorField,
  ],
};
