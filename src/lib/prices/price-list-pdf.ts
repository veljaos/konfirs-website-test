import type { ServiceGroup } from './services';
import type { PriceWords } from './words';

/** What the PDF says that the page also says, already in the reader's language. */
export interface PriceListText {
  title: string;
  issuer: { name: string; address: string[]; email: string; pib: string; maticniBroj: string };
  /** "31.12.2026." */
  changed: string;
  labels: {
    changed: string;
    currency: string;
    vat: string;
    service: string;
    client: string;
    regular: string;
  };
  /** "Cene su bez PDV-a." */
  allNet: string;
  /** Who counts as a client, then what the monthly fee holds, then the rules. */
  notes: string[];
}

/**
 * The price list of additional services, for the document engine.
 *
 * The same rows the page draws, in the same order. The engine has a document
 * of this kind of its own and works nothing out: every price arrives as the
 * words that will be printed.
 */
export function priceListDocument(
  groups: readonly ServiceGroup[],
  text: PriceListText,
  price: (row: ServiceGroup['rows'][number]) => PriceWords,
  script: 'Latn' | 'Cyrl' = 'Latn',
): Record<string, unknown> {
  const { issuer, labels } = text;
  return {
    type: 'pricing.price_list',
    schemaVersion: '1',
    locale: { lang: 'sr', script },
    issuer: {
      name: issuer.name,
      ...(issuer.address.length ? { address: issuer.address } : {}),
      ...(issuer.pib ? { taxId: issuer.pib } : {}),
      ...(issuer.maticniBroj ? { registrationNo: issuer.maticniBroj } : {}),
      ...(issuer.email ? { email: issuer.email } : {}),
    },
    options: { pdfStandard: 'a-2b' },
    document: {
      title: text.title,
      footer: [issuer.name, issuer.maticniBroj ? `MB: ${issuer.maticniBroj}` : '', issuer.email]
        .filter(Boolean)
        .join(' · '),
      rows: [
        { label: labels.changed, lines: [text.changed], numeric: true },
        { label: labels.currency, lines: ['RSD'] },
        { label: labels.vat, lines: [text.allNet] },
      ],
      columns: [
        { label: labels.service },
        { label: labels.client, align: 'right', width: 34 },
        { label: labels.regular, align: 'right', width: 34 },
      ],
      items: groups.flatMap((group) => [
        [{ text: group.title, group: true, ...(group.note ? { sub: group.note } : {}) }],
        ...group.rows.map((row) => {
          const said = price(row);
          return [
            row.unit ? { text: row.name, sub: row.unit } : row.name,
            said.client?.net ?? said.regular.net,
            said.regular.net,
          ];
        }),
      ]),
      ...(text.notes.length ? { notes: text.notes } : {}),
    },
  };
}
