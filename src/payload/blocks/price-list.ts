import type { Block } from 'payload';
import { anchorField, headingFields, spacingField } from './shared';

/**
 * The price list of one product, drawn from the catalogue.
 *
 * Nothing about a package is typed into the page: its name, what is in it,
 * the modules, the limits and every price come from "Proizvodi i cene", so
 * two pages cannot say two things about the same package. What is written
 * here is the text around the table.
 */
export const PriceListBlock: Block = {
  slug: 'priceList',
  labels: { singular: 'Cenovnik proizvoda', plural: 'Cenovnici proizvoda' },
  fields: [
    ...headingFields(),
    {
      name: 'product',
      type: 'relationship',
      label: 'Proizvod',
      relationTo: 'products',
      required: true,
      admin: {
        description: 'Paketi, moduli, ograničenja i dodaci ovog proizvoda, sa cenama.',
      },
    },
    {
      name: 'configurator',
      label: 'Ponudi i podešavanje paketa',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'Ispod paketa stoji mali alat u kome posetilac bira paket, dodatke i količine i dobija sažetak, pa upit sa tim izborom.',
      },
    },
    {
      type: 'collapsible',
      label: 'Tekst oko tabele ispod paketa',
      admin: { initCollapsed: true },
      fields: [
        { name: 'detailsHeading', type: 'text', label: 'Naslov tabele', localized: true },
        { name: 'detailsNote', type: 'textarea', label: 'Napomena ispod tabele', localized: true },
      ],
    },
    { name: 'note', type: 'textarea', label: 'Napomena na kraju', localized: true },
    spacingField,
    anchorField,
  ],
};
