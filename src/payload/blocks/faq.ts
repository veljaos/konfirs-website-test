import type { Block } from 'payload';
import { anchorField, ctaField, headingFields, spacingField, variantField } from './shared';

export const Faq: Block = {
  slug: 'faq',
  labels: { singular: 'Pitanja', plural: 'Odeljci sa pitanjima' },
  fields: [
    variantField([
      { label: 'Harmonika', value: 'accordion' },
      { label: 'Svi odgovori otvoreni', value: 'plain' },
    ]),
    ...headingFields(),
    {
      name: 'items',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      minRows: 1,
      required: true,
      labels: { singular: 'Pitanje', plural: 'Pitanja' },
      fields: [
        { name: 'question', type: 'text', localized: true, required: true },
        { name: 'answer', type: 'textarea', localized: true, required: true },
        // Some answers are "yes, and it has a page of its own". The link is
        // a field rather than an address typed into the answer, so it can be
        // changed without rewriting the sentence, and so the answer that
        // search engines are given stays a sentence.
        ctaField('link', 'Kuda vodi ovaj odgovor, ako nekuda vodi'),
      ],
    },
    {
      name: 'emitJsonLd',
      type: 'checkbox',
      defaultValue: true,
      label: 'Reci i pretraživačima da su ovo pitanja i odgovori',
      admin: { position: 'sidebar' },
    },
    anchorField,
    spacingField,
  ],
};
