import type { Block } from 'payload';
import { anchorField, headingFields, spacingField } from './shared';

/**
 * The price list of additional services, drawn from the collection.
 *
 * The rows are not typed into the page: they are their own collection, so
 * the same list can stand on konfirs.com, on Intelligence and on Insights,
 * each showing only its own rows, and a price changed once is changed
 * everywhere.
 */
export const ServicePricesBlock: Block = {
  slug: 'servicePrices',
  labels: { singular: 'Cenovnik usluga', plural: 'Cenovnici usluga' },
  fields: [
    ...headingFields(),
    {
      name: 'notes',
      label: 'Napomene iznad tabele',
      type: 'array',
      admin: {
        description:
          'Jedna po redu. Na primer: sve cene su u dinarima; cene su minimalne i predmet su ugovora.',
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      fields: [{ name: 'text', type: 'textarea', localized: true, required: true }],
    },
    {
      name: 'included',
      type: 'group',
      label: 'Uključeno u mesečnu naknadu',
      admin: { description: 'Stoji iznad tabela. Prazan spisak se ne prikazuje.' },
      fields: [
        { name: 'title', type: 'text', label: 'Naslov', localized: true },
        { name: 'lead', type: 'textarea', label: 'Rečenica ispod naslova', localized: true },
        {
          name: 'items',
          type: 'array',
          label: 'Spisak',
          labels: { singular: 'Posao', plural: 'Poslovi' },
          admin: { components: { RowLabel: '@/payload/components/row-label#TextRow' } },
          fields: [{ name: 'text', type: 'text', localized: true, required: true }],
        },
        { name: 'after', type: 'textarea', label: 'Rečenica ispod spiska', localized: true },
      ],
    },
    {
      name: 'rules',
      type: 'group',
      label: 'Doplate i pravila',
      admin: { description: 'Stoji ispod tabela. Prazan spisak se ne prikazuje.' },
      fields: [
        { name: 'title', type: 'text', label: 'Naslov', localized: true },
        {
          name: 'items',
          type: 'array',
          label: 'Spisak',
          labels: { singular: 'Pravilo', plural: 'Pravila' },
          admin: { components: { RowLabel: '@/payload/components/row-label#CardRow' } },
          fields: [
            { name: 'title', type: 'text', label: 'Kada', localized: true, required: true },
            { name: 'text', type: 'textarea', label: 'Šta važi', localized: true, required: true },
          ],
        },
      ],
    },
    {
      name: 'pdf',
      type: 'checkbox',
      label: 'Dugme „Preuzmite cenovnik”',
      defaultValue: true,
      admin: { description: 'Isti cenovnik kao PDF, sa datumom poslednje izmene.' },
    },
    {
      name: 'onlyThisSite',
      label: 'Samo usluge ovog sajta',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'Uključeno: tabela prikazuje samo usluge označene za sajt na kom strana stoji.',
      },
    },
    spacingField,
    anchorField,
  ],
};
