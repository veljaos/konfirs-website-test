import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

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
