import type { Block } from 'payload';
import { anchorField, ctaField, headingFields, variantField } from './shared';

export const CalculatorBlock: Block = {
  slug: 'calculator',
  labels: { singular: 'Kalkulator', plural: 'Kalkulatori' },
  fields: [
    variantField([
      { label: 'Na strani', value: 'embedded' },
      { label: 'Istaknut, sa svojim pitanjima', value: 'feature' },
      { label: 'Kartica sa vezom ka njemu', value: 'linked' },
    ]),
    ...headingFields({ eyebrow: false }),
    { name: 'calculator', type: 'relationship', relationTo: 'calculators', required: true },
    {
      name: 'questions',
      type: 'array',
      label: 'Pitanja ispod kalkulatora',
      admin: {
        description:
          'Samo za istaknut oblik. Pitanja o ovom računu stoje odmah ispod njega, a ne na dnu strane.',
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
        condition: (_, siblings: Partial<{ variant: string }>) => siblings.variant === 'feature',
      },
      labels: { singular: 'Pitanje', plural: 'Pitanja' },
      fields: [
        { name: 'question', type: 'text', localized: true, required: true },
        { name: 'answer', type: 'textarea', localized: true, required: true },
        ctaField('link', 'Kuda vodi ovaj odgovor, ako nekuda vodi'),
      ],
    },
    anchorField,
  ],
};
