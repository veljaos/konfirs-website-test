import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

/**
 * The knowledge base listing. Summaries are public and indexed; bodies open
 * only with a subscription, which the renderer asks lib/access about.
 */
export const KbList: Block = {
  slug: 'kbList',
  labels: { singular: 'Baza znanja', plural: 'Spiskovi iz baze znanja' },
  fields: [
    variantField([
      { label: 'Najnovije', value: 'latest' },
      { label: 'Po temi', value: 'topic' },
    ]),
    ...headingFields(),
    {
      name: 'topic',
      type: 'text',
      admin: { condition: (_d, siblings) => siblings?.variant === 'topic' },
    },
    { name: 'limit', type: 'number', defaultValue: 6, min: 1, max: 50 },
    anchorField,
  ],
};
