import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

export const CaseStudyList: Block = {
  slug: 'caseStudyList',
  labels: { singular: 'Primer iz prakse', plural: 'Spiskovi primera iz prakse' },
  fields: [
    variantField([
      { label: 'Kartice', value: 'cards' },
      { label: 'Spisak', value: 'list' },
    ]),
    ...headingFields(),
    { name: 'caseStudies', type: 'relationship', relationTo: 'caseStudies', hasMany: true },
    { name: 'limit', type: 'number', defaultValue: 3, min: 1, max: 24 },
    anchorField,
  ],
};
