import type { CollectionConfig } from 'payload';
import type { BlockKind, CheckKind, FieldKind } from '@/lib/documents/compose';
import { UPLOAD_MIME_TYPES } from '@/lib/forms/kinds';
import { editorForTheirSites, publishedOrStaff } from '../access';
import {
  accessField,
  placeholderField,
  siteField,
  slugField,
  validityFields,
} from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { noPlaceholderWhenPublished, readBeforePublishing } from '../hooks/publish-guards';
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
const FIELD_LABELS: Record<FieldKind, string> = {
  text: 'Kratak odgovor',
  textarea: 'Duži odgovor, u više redova',
  date: 'Datum',
  year: 'Godina (prošla, ova ili sledeća)',
  number: 'Broj',
  amount: 'Iznos u dinarima',
  select: 'Izbor',
};

const BLOCK_LABELS: Record<BlockKind, string> = {
  preamble: 'Uvodna rečenica',
  title: 'Naslov dokumenta',
  number: 'Broj ispod naslova (samo ugovor)',
  article: 'Član (samo ugovor, broji se sam)',
  subsection: 'Podnaslov (samo akt)',
  text: 'Pasus',
  point: 'Tačka (broji se sama)',
  'numbered-sub': 'Podtačke, jedna po redu',
  dash: 'Stavka sa crticom',
  plain: 'Red bez uvlačenja',
  table: 'Tabela',
  signature: 'Potpis',
  'signature-row': 'Potpisi jedan pored drugog',
  page: 'Nova strana',
};

const CHECK_LABELS: Record<CheckKind, string> = {
  before: 'je pre dana',
  after: 'je posle dana',
  less: 'je manje od',
  more: 'je više od',
  workdays: 'je više nego radnih dana od..do',
};

const optionsOf = <Kind extends string>(labels: Record<Kind, string>) =>
  (Object.keys(labels) as Kind[]).map((value) => ({ label: labels[value], value }));

const WHEN =
  'Prazno: uvek. „rok”: kada je na polje odgovoreno. „!rok”: kada nije. „vrsta=Određeno vreme” ili „vrsta!=Određeno vreme”: prema izboru. Znak & spaja uslove koji svi moraju da važe, a | one od kojih je dovoljan jedan.';

export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Dokument', plural: 'Dokumenti' },
  admin: {
    group: 'Sadržaj',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'access', 'site', 'downloadCount', '_status'],
    livePreview: {
      url: ({ data }) =>
        `/api/preview?collection=documents&slug=${encodeURIComponent(String(data?.slug ?? ''))}&site=${String(data?.site ?? 'www')}`,
    },
  },
  // A document nobody has read yet is a draft: it has its page and its form
  // for whoever is to read it, and no visitor finds it.
  versions: { drafts: true, maxPerDoc: 25 },
  access: {
    // The row is public so a locked document can still be listed with its
    // description; the file behind it is not.
    read: publishedOrStaff,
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
    beforeValidate: [
      uniqueSlugPerSiteAndLocale('documents'),
      noPlaceholderWhenPublished,
      readBeforePublishing,
    ],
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
              'Prepisuje se iz kataloga (pnpm folio:types): oznaku koju pogon ne poznaje odbija kada se dokument crta.',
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
          name: 'engineCompany',
          label: 'Pitajte za firmu i bez memoranduma',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description:
              'Za ugovor: posetilac upisuje istu firmu, broj i datum, a u tekst idu kao {{zaglavlje_naziv}}, {{zaglavlje_sediste}}, {{zaglavlje_mb}}, {{zaglavlje_pib}}, {{dokument_broj}} i {{dokument_datum}}.',
            condition: (_data, siblings: Record<string, unknown>) =>
              siblings.engineLetterhead === false,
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
              options: optionsOf(FIELD_LABELS),
            },
            {
              name: 'options',
              label: 'Mogući odgovori',
              type: 'textarea',
              admin: {
                description: 'Jedan u redu. Izabrani odgovor ide u dokument ovako kako piše.',
                condition: (_data, siblings: Record<string, unknown>) => siblings.kind === 'select',
              },
            },
            { name: 'required', type: 'checkbox', defaultValue: true },
            { name: 'hint', type: 'text', localized: true },
            {
              name: 'group',
              label: 'Grupa',
              type: 'text',
              localized: true,
              admin: { description: 'Polja sa istom grupom stoje zajedno, pod tim naslovom.' },
            },
            {
              name: 'when',
              label: 'Pita se samo ako',
              type: 'text',
              admin: { description: WHEN },
            },
          ],
        },
        {
          name: 'engineBody',
          type: 'array',
          label: 'Sam dokument',
          admin: {
            components: { RowLabel: '@/payload/components/row-label#CardRow' },
            description:
              'Po jedan blok za svaki deo dokumenta, redom. U tekstu sme da stoji {{name}} za bilo koje polje iznad, a deo u duplim uglastim zagradama, na primer [[, PIB: {{pib}}]], štampa se samo ako je na polje u njemu odgovoreno.',
          },
          fields: [
            {
              name: 'kind',
              type: 'select',
              required: true,
              defaultValue: 'text',
              options: optionsOf(BLOCK_LABELS),
            },
            {
              name: 'text',
              label: 'Tekst',
              type: 'textarea',
              localized: true,
              admin: {
                description:
                  'Tabela: jedan red teksta je jedan red tabele, a | je granica ćelije. Prvi red su nazivi kolona, uz širinu u milimetrima, i minus za poravnanje desno: „Iznos :-40”. Red koji počinje sa = je zbir. Potpisi jedan pored drugog: po jedan red za svakoga, „POSLODAVAC | Naziv firme | Ime”.',
                condition: (_data, siblings: Record<string, unknown>) => siblings.kind !== 'page',
              },
            },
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
            {
              name: 'when',
              label: 'Štampa se samo ako',
              type: 'text',
              admin: { description: WHEN },
            },
          ],
        },
        {
          name: 'engineChecks',
          label: 'Upozorenja',
          type: 'array',
          admin: {
            components: { RowLabel: '@/payload/components/row-label#CheckRow' },
            description:
              'Šta liči na grešku dok se obrazac popunjava. Upozorenje stoji uz polje i nikoga ne zaustavlja: dokument može da se napravi i tako.',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'field',
                  label: 'Polje',
                  type: 'text',
                  required: true,
                  admin: { description: 'Naziv polja iz spiska iznad.' },
                },
                {
                  name: 'kind',
                  label: 'Kada',
                  type: 'select',
                  required: true,
                  defaultValue: 'after',
                  options: optionsOf(CHECK_LABELS),
                },
                {
                  name: 'against',
                  label: 'Od čega',
                  type: 'text',
                  required: true,
                  admin: {
                    description:
                      'Drugo polje ili broj. Uz polje sa datumom može i pomeraj: „prvi_dan-15” je petnaest dana ranije, „pocetak+24m” dvadeset četiri meseca kasnije. Za radne dane dva polja sa datumom: „prvi_dan..poslednji_dan”.',
                  },
                },
              ],
            },
            {
              name: 'message',
              label: 'Šta piše',
              type: 'text',
              localized: true,
              required: true,
            },
            {
              name: 'when',
              label: 'Važi samo ako',
              type: 'text',
              admin: { description: WHEN },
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
