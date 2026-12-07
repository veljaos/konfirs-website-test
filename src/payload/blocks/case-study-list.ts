import type { Block } from 'payload';
import { anchorField, headingFields, variantField } from './shared';

export const CaseStudyList: Block = {
  slug: 'caseStudyList',
  labels: { singular: 'Case studies', plural: 'Case study lists' },
  fields: [
    variantField([
      { label: 'Cards', value: 'cards' },
      { label: 'List', value: 'list' },
    ]),
    ...headingFields(),
    { name: 'caseStudies', type: 'relationship', relationTo: 'caseStudies', hasMany: true },
    { name: 'limit', type: 'number', defaultValue: 3, min: 1, max: 24 },
    anchorField,
  ],
};
