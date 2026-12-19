import type { Block } from 'payload';
import { anchorField, headingFields, spacingField } from './shared';

/**
 * The company's own numbers, from the one place they are kept.
 *
 * Nothing here is typed into the page: the name, the address, the PIB, the
 * matični broj, the activity code and the bank accounts are read from
 * Naplata i predračun, which is where the pro forma reads them too, so the
 * page and the document cannot say different things. Every number has a
 * copy button, because a number on a screen is a number somebody is about
 * to retype into a bank.
 *
 * There is no telephone number, here or anywhere.
 */
export const CompanyFactsBlock: Block = {
  slug: 'companyFacts',
  labels: { singular: 'Podaci o firmi', plural: 'Podaci o firmi' },
  fields: [
    ...headingFields(),
    {
      name: 'note',
      label: 'Napomena ispod',
      type: 'textarea',
      localized: true,
      admin: { description: 'Na primer zašto ovi podaci stoje javno. Nije obavezna.' },
    },
    spacingField,
    anchorField,
  ],
};
