import type { ArrayField } from 'payload';
import type { BlockKind } from '@/lib/documents/envelope';

/** The parts a drawn document is made of, by the names the admin shows. */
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

/** Labelled options from a record of labels. */
export const optionsOf = <Kind extends string>(labels: Record<Kind, string>) =>
  (Object.keys(labels) as Kind[]).map((value) => ({ label: labels[value], value }));

/** How a condition is written, under every field that takes one. */
export const WHEN =
  'Prazno: uvek. „rok”: kada je na polje odgovoreno. „!rok”: kada nije. „vrsta=Određeno vreme” ili „vrsta!=Određeno vreme”: prema izboru. Znak & spaja uslove koji svi moraju da važe, a | one od kojih je dovoljan jedan.';

/**
 * The body of a document as a list of blocks: one field, shared by the
 * documents a visitor makes and by the contract a buyer is sent.
 */
export function documentBlocks(options: {
  name: string;
  label: string;
  description: string;
  /** Off for a paper that is written in one language only, whoever reads it. */
  localized?: boolean;
}): ArrayField {
  const localized = options.localized !== false;
  return {
    name: options.name,
    type: 'array',
    label: options.label,
    labels: { singular: 'Blok', plural: 'Blokovi' },
    admin: {
      components: { RowLabel: '@/payload/components/row-label#CardRow' },
      description: options.description,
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
        localized,
        admin: {
          description:
            'Tabela: jedan red teksta je jedan red tabele, a | je granica ćelije. Prvi red su nazivi kolona, uz širinu u milimetrima, i minus za poravnanje desno: „Iznos :-40”. Red koji počinje sa = je zbir. Potpisi jedan pored drugog: po jedan red za svakoga, „POSLODAVAC | Naziv firme | Ime”.',
          condition: (_data, siblings: Record<string, unknown>) => siblings.kind !== 'page',
        },
      },
      {
        name: 'role',
        type: 'text',
        localized,
        admin: {
          description: 'Za blok sa potpisom: ko potpisuje, na primer Direktor.',
          condition: (_data, siblings: Record<string, unknown>) => siblings.kind === 'signature',
        },
      },
      {
        name: 'when',
        label: 'Štampa se samo ako',
        type: 'text',
        admin: { description: WHEN },
      },
    ],
  };
}
