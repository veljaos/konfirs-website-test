import type { DocumentField } from './envelope';

/**
 * The head of a generated document belongs to whoever is making it.
 *
 * A decision about a company's stocktaking is that company's document. It
 * carries that company's name, address, matični broj and, where there is
 * one, PIB; it carries that company's own number and date; and the person
 * who signs it is theirs. Konfirs made the tool, and a tool does not put its
 * own letterhead on what it makes.
 *
 * Before this round the generator printed the Konfirs letterhead, the
 * Konfirs PIB and matični broj, a Konfirs footer and a Konfirs number
 * `OD-POPIS-0001` on a document belonging to someone else's company. That
 * document was not usable, and worse, it was wrong: it said Konfirs decided
 * something Konfirs had nothing to do with.
 *
 * So every generated document asks for its own head. These fields are not
 * typed into the admin per document: they are the same for every template
 * that carries a letterhead, and they are added in front of the template's
 * own questions.
 */

/** The field names, so nothing else has to spell them. */
export const HEADER = {
  name: 'zaglavlje_naziv',
  address: 'zaglavlje_sediste',
  mb: 'zaglavlje_mb',
  pib: 'zaglavlje_pib',
  number: 'dokument_broj',
  date: 'dokument_datum',
} as const;

export const HEADER_NAMES: readonly string[] = Object.values(HEADER);

/**
 * The questions, in the order they are asked. Only the company's name has
 * to be answered: a preduzetnik may have no PIB, a number is the company's
 * own business, and the date is filled in already.
 */
export const HEADER_FIELDS: readonly DocumentField[] = [
  {
    name: HEADER.name,
    label: 'Naziv Vaše firme',
    kind: 'text',
    required: true,
    hint: 'Onako kako stoji u APR-u. Ovo ide u zaglavlje dokumenta.',
  },
  {
    name: HEADER.address,
    label: 'Sedište',
    kind: 'text',
    required: false,
    hint: 'Ulica i broj, pa mesto.',
  },
  { name: HEADER.mb, label: 'Matični broj', kind: 'text', required: false },
  {
    name: HEADER.pib,
    label: 'PIB',
    kind: 'text',
    required: false,
    hint: 'Ako ga imate. Preduzetnik paušalac ga ne mora imati.',
  },
  {
    name: HEADER.number,
    label: 'Broj dokumenta',
    kind: 'text',
    required: false,
    hint: 'Vaš broj, iz Vaše delovodne knjige. Ostavite prazno ako ga ne vodite.',
  },
  {
    name: HEADER.date,
    label: 'Datum',
    kind: 'date',
    required: false,
    hint: 'Današnji datum je već upisan.',
  },
];

export interface DocumentHeader {
  name: string;
  lines: string[];
  number: string;
  date: string;
}

/** The head of the document, out of what the visitor typed. */
export function headerFrom(values: Record<string, string>, today: string): DocumentHeader {
  const text = (key: string) => (values[key] ?? '').trim();
  const name = text(HEADER.name);
  const mb = text(HEADER.mb);
  const pib = text(HEADER.pib);
  return {
    name,
    // An empty detail is left out rather than printed as a blank row: a
    // letterhead with a gap in it looks like a fault in the document.
    lines: [text(HEADER.address), pib ? `PIB: ${pib}` : '', mb ? `MB: ${mb}` : ''].filter(Boolean),
    number: text(HEADER.number),
    date: text(HEADER.date) || today,
  };
}
