import type { Block } from 'payload';
import { LEAD_KIND_META, LEAD_KINDS } from '@/lib/forms/kinds';
import { anchorField, headingFields, spacingField, variantField } from './shared';

/**
 * A form section names a form kind; the component for that kind is in
 * components/forms. Rule 6 of the acceptance list: what happens next is
 * written above the submit button, so that text is a field, not a constant.
 */
export const FormBlock: Block = {
  slug: 'form',
  labels: { singular: 'Obrazac', plural: 'Obrasci' },
  fields: [
    variantField([
      { label: 'Na strani', value: 'inline' },
      { label: 'U okviru', value: 'boxed' },
    ]),
    ...headingFields(),
    {
      name: 'formKind',
      type: 'select',
      required: true,
      options: LEAD_KINDS.map((kind) => ({ label: LEAD_KIND_META[kind].label, value: kind })),
    },
    {
      name: 'whatHappensNext',
      type: 'textarea',
      localized: true,
      admin: { description: 'Stoji iznad dugmeta: šta radimo i kada odgovaramo.' },
    },
    anchorField,
    spacingField,
  ],
};
