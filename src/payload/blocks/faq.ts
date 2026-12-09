import type { Block } from 'payload';
import { anchorField, ctaField, headingFields, variantField } from './shared';

export const Faq: Block = {
  slug: 'faq',
  labels: { singular: 'Questions', plural: 'Question sections' },
  fields: [
    variantField([
      { label: 'Accordion', value: 'accordion' },
      { label: 'All open', value: 'plain' },
    ]),
    ...headingFields(),
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      required: true,
      labels: { singular: 'Question', plural: 'Questions' },
      fields: [
        { name: 'question', type: 'text', localized: true, required: true },
        { name: 'answer', type: 'textarea', localized: true, required: true },
        // Some answers are "yes, and it has a page of its own". The link is
        // a field rather than an address typed into the answer, so it can be
        // changed without rewriting the sentence, and so the answer that
        // search engines are given stays a sentence.
        ctaField('link', 'Where this answer leads, if anywhere'),
      ],
    },
    {
      name: 'emitJsonLd',
      type: 'checkbox',
      defaultValue: true,
      label: 'Also tell search engines these are questions and answers',
      admin: { position: 'sidebar' },
    },
    anchorField,
  ],
};
