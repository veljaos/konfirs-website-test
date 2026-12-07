import type { CollectionConfig } from 'payload';
import { CALCULATOR_KINDS } from '@/lib/calculators/kinds';
import { anyone, editorForTheirSites } from '../access';
import { placeholderField, seoField, siteField, slugField } from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';

/**
 * A calculator row is the page around a calculator: its name, what it is for,
 * and which component runs it. The arithmetic is a pure function in
 * lib/calculators, unit-tested against hand-computed cases; the yearly
 * parameters are in the `calculatorParameters` global.
 */
export const Calculators: CollectionConfig = {
  slug: 'calculators',
  admin: { group: 'Content', useAsTitle: 'name', defaultColumns: ['name', 'kind', 'site'] },
  access: {
    read: anyone,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  hooks: {
    beforeValidate: [uniqueSlugPerSiteAndLocale('calculators')],
    afterChange: [indexOnChange],
    afterDelete: [dropFromIndex],
  },
  fields: [
    siteField(),
    { name: 'name', type: 'text', localized: true, required: true },
    slugField('name'),
    placeholderField(),
    {
      name: 'kind',
      type: 'select',
      required: true,
      options: CALCULATOR_KINDS.map((kind) => ({ label: kind, value: kind })),
      admin: {
        description:
          'Picks the component that runs it. Adding a kind is one file plus one entry here.',
      },
    },
    { name: 'description', type: 'textarea', localized: true, required: true },
    {
      name: 'assumptions',
      type: 'array',
      labels: { singular: 'Assumption', plural: 'Assumptions' },
      fields: [{ name: 'text', type: 'text', localized: true, required: true }],
      admin: { description: 'What the result takes for granted. Shown under the result.' },
    },
    {
      name: 'parametersByYear',
      type: 'json',
      admin: {
        description:
          'Overrides for this calculator only, keyed by year. Left empty, the global parameters are used.',
      },
    },
    seoField(),
  ],
};
