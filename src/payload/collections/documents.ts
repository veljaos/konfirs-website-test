import type { CollectionConfig } from 'payload';
import { BLOCK_KINDS, FIELD_KINDS } from '@/lib/documents/envelope';
import { UPLOAD_MIME_TYPES } from '@/lib/forms/kinds';
import { anyone, editorForTheirSites } from '../access';
import {
  accessField,
  placeholderField,
  siteField,
  slugField,
  validityFields,
} from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';
import { GENERATED_DIR } from '../upload-dirs';
import { searchFields } from '../fields/search';

/**
 * Forms and templates a visitor downloads.
 *
 * A row is one of two things. Either it carries an uploaded file, which goes
 * through /api/download/[id]; or it is generated, and then it carries the
 * document engine's type key, the fields the visitor fills in and the body
 * of the document, and goes through /api/dokumenti/[id]. Either way
 * lib/access is asked first and the download is recorded, so the count on
 * the page is a fact rather than an estimate.
 *
 * The type key belongs to the engine's catalogue and is never invented here:
 * `pnpm folio:types` prints it, or `GET /v1/types` on the running service.
 */
export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Dokument', plural: 'Dokumenti' },
  admin: {
    group: 'Sadržaj',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'access', 'site', 'downloadCount'],
  },
  access: {
    // The row is public so a locked document can still be listed with its
    // description; the file behind it is not.
    read: anyone,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  upload: {
    staticDir: GENERATED_DIR,
    mimeTypes: [
      ...UPLOAD_MIME_TYPES,
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
  },
  hooks: {
    beforeValidate: [uniqueSlugPerSiteAndLocale('documents')],
    afterChange: [indexOnChange],
    afterDelete: [dropFromIndex],
  },
  fields: [
    siteField(),
    { name: 'title', type: 'text', localized: true, required: true },
    slugField(),
    placeholderField(),
    { name: 'description', type: 'textarea', localized: true, required: true },
    {
      name: 'sample',
      label: 'Kratko, krupno',
      type: 'text',
      localized: true,
      admin: {
        description: 'Dve do tri reči koje stoje krupno na kartici. Prazno, stoji naziv dokumenta.',
      },
    },
    {
      name: 'answers',
      label: 'Na šta odgovara',
      type: 'text',
      localized: true,
      admin: {
        description: 'Jedna rečenica, na spisku dokumenata: kada se ovaj dokument koristi.',
      },
    },
    {
      name: 'popular',
      label: 'Često korišćen',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Stoji u redu „Popularno” na vrhu spiska.' },
    },
    {
      name: 'category',
      type: 'text',
      localized: true,
      index: true,
      admin: { description: 'Grupiše dokumente na spisku. „Obrasci”, „Ugovori”, „Odluke”.' },
    },
    accessField('public'),
    validityFields(),
    {
      name: 'tags',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
      },
      fields: [{ name: 'tag', type: 'text', localized: true, required: true }],
    },
    {
      type: 'collapsible',
      label: 'Dokument koji se crta',
      admin: {
        initCollapsed: true,
        description:
          'Popunite ovo i strana prikazuje obrazac umesto dugmeta za preuzimanje: posetilac odgovara, mašina crta PDF, i ništa se ne čuva. Ostavite prazno i služi se otpremljeni fajl kao i do sada.',
      },
      fields: [
        {
          name: 'engineType',
          type: 'text',
          admin: {
            description:
              'Oznaka vrste u pogonu za dokumente, na primer act.decision ili contract.standard. ' +
              'Copy it from the catalogue (pnpm folio:types); a key the engine does not know ' +
              'is refused when the document is drawn.',
          },
        },
        {
          name: 'engineLetterhead',
          type: 'checkbox',
          defaultValue: true,
          label: 'Otvorite memorandumom i brojem',
          admin: {
            description:
              'Akt, odluka i dopis nose i jedno i drugo, i tada se posetiocu dodaju pitanja za zaglavlje: naziv njegove firme, sedište, matični broj, PIB, broj i datum. Ugovor ne nosi ništa od toga: sam se imenuje u podnožju, a strane navodi u svojim blokovima, i mašina odbija blok koji ta porodica ne prima.',
          },
        },
        {
          name: 'engineFields',
          type: 'array',
          label: 'Polja koja posetilac popunjava',
          admin: {
            components: { RowLabel: '@/payload/components/row-label#TextRow' },
            description: 'Svako postaje polje na strani. U telu dokumenta se poziva kao {{name}}.',
          },
          fields: [
            {
              name: 'name',
              type: 'text',
              required: true,
              admin: { description: 'Slova, cifre i crtice. To je ono što {{name}} pogađa.' },
            },
            { name: 'label', type: 'text', localized: true, required: true },
            {
              name: 'kind',
              type: 'select',
              required: true,
              defaultValue: 'text',
              options: FIELD_KINDS.map((kind) => ({ label: kind, value: kind })),
            },
            { name: 'required', type: 'checkbox', defaultValue: true },
            { name: 'hint', type: 'text', localized: true },
          ],
        },
        {
          name: 'engineBody',
          type: 'array',
          label: 'Sam dokument',
          admin: {
            components: { RowLabel: '@/payload/components/row-label#CardRow' },
            description:
              'Po jedan blok za svaki deo dokumenta, redom. U tekstu sme da stoji {{name}} za bilo koje polje iznad.',
          },
          fields: [
            {
              name: 'kind',
              type: 'select',
              required: true,
              defaultValue: 'text',
              options: BLOCK_KINDS.map((kind) => ({ label: kind, value: kind })),
            },
            { name: 'text', type: 'textarea', localized: true, required: true },
            {
              name: 'role',
              type: 'text',
              localized: true,
              admin: {
                description: 'Za blok sa potpisom: ko potpisuje, na primer Direktor.',
                condition: (_data, siblings: Record<string, unknown>) =>
                  siblings.kind === 'signature',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'downloadCount',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Broji se iz preuzimanja, ne upisuje se rukom.',
      },
    },
    searchFields(),
  ],
};
