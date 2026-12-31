import type { Field } from 'payload';
import { LEGAL_NAMES } from '@/lib/legal/values';

const FORMAT =
  'Prazan red počinje nov pasus, red koji počinje sa „- ” je stavka, red koji počinje sa „|” je red tabele, a [reči](/adresa) je veza.';

/** The numbered articles of a legal text; the number is its place. */
export const articlesField = (options: { names: boolean }): Field => ({
  name: 'articles',
  label: 'Članovi',
  labels: { singular: 'Član', plural: 'Članovi' },
  type: 'array',
  minRows: 1,
  admin: {
    initCollapsed: true,
    description: options.names
      ? `Broj člana je njegovo mesto na spisku. Umesto podatka koji se menja upišite njegovo ime u dvostrukim zagradama: ${Object.entries(
          LEGAL_NAMES,
        )
          .map(([name, what]) => `{{${name}}} je ${what}`)
          .join(', ')}. Vrednost se upisuje kada se verzija objavi.`
      : 'Broj člana je njegovo mesto na spisku.',
    components: { RowLabel: '@/payload/components/row-label#ArticleLabel' },
  },
  fields: [
    { name: 'heading', label: 'Naslov', type: 'text', required: true },
    {
      name: 'text',
      label: 'Tekst',
      type: 'textarea',
      required: true,
      admin: { rows: 10, description: FORMAT },
    },
    {
      name: 'source',
      label: 'Izvor, samo za Vas',
      type: 'textarea',
      admin: {
        description:
          'Propis, broj Službenog glasnika i član na kome rečenica počiva. Ne vidi se na sajtu.',
      },
    },
  ],
});
