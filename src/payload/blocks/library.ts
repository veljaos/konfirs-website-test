import type { Block } from 'payload';
import { anchorField, headingFields } from './shared';

/**
 * A library: everything of one kind, with a search box and its categories.
 *
 * There will be many calculators and many documents, and a page that lists
 * them one under another stops working at about fifteen. This is the shape
 * that keeps working: search at the top for the reader who knows what they
 * want, the frequently used ones under it, then the categories, then the
 * whole list as cards.
 *
 * It fills itself from the collection; nothing is chosen by hand, so a new
 * calculator is on the page the moment it is published.
 */
export const LibraryBlock: Block = {
  slug: 'library',
  labels: { singular: 'Biblioteka', plural: 'Biblioteke' },
  fields: [
    {
      name: 'of',
      label: 'Šta se nabraja',
      type: 'select',
      required: true,
      defaultValue: 'calculators',
      options: [
        { label: 'Kalkulatori', value: 'calculators' },
        { label: 'Dokumenti', value: 'documents' },
      ],
    },
    ...headingFields(),
    {
      name: 'popularHeading',
      label: 'Naslov iznad čestih',
      type: 'text',
      localized: true,
      admin: { description: 'Ostavite prazno i red „Popularno” se ne prikazuje.' },
    },
    {
      name: 'searchPlaceholder',
      label: 'Šta piše u polju za pretragu',
      type: 'text',
      localized: true,
    },
    anchorField,
  ],
};
