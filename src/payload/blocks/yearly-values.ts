import type { Block } from 'payload';
import { anchorField, headingFields, spacingField } from './shared';

/**
 * Figures out of the yearly table, on a page.
 *
 * Nothing is typed here: the amounts, the day each applies from and the ones
 * before it are read from Vrednosti za kalkulatore. A new year is a new row
 * there, and the page follows on the day the row says.
 */
export const YearlyValuesBlock: Block = {
  slug: 'yearlyValues',
  labels: { singular: 'Vrednosti iz godišnje tabele', plural: 'Vrednosti iz godišnje tabele' },
  fields: [
    ...headingFields({ eyebrow: false }),
    {
      name: 'valueGroup',
      label: 'Grupa',
      type: 'text',
      required: true,
      admin: {
        description:
          'Ista reč koja stoji u polju „Grupa” u Podešavanja, Vrednosti za kalkulatore, Ostale vrednosti.',
      },
    },
    { name: 'note', type: 'textarea', localized: true, label: 'Napomena ispod' },
    spacingField,
    anchorField,
  ],
};
