import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { formatRsd, VAT_RATE, vatFromGross, vatOnNet, type Para } from './money';
import { ipsPayload, qrAllowed } from './ips';
import { referenceFor } from './model97';

/**
 * The three invoices, as Liro Folio takes them.
 *
 * Shapes, labels and notes are the ones in `documents/samples/invoices`,
 * which are the approved documents. Everything that changes between two
 * invoices is an argument here; everything that does not is written once.
 *
 * Every figure arrives already printed, because the engine computes nothing.
 */

export interface Party {
  name: string;
  lines: string[];
}

export interface Seller extends Party {
  email: string;
  account: string;
  city: string;
  street: string;
}

export interface InvoiceInput {
  seller: Seller;
  buyer: Party;
  /** The training, as it is named on the invoice. */
  courseTitle: string;
  courseSubtitle: string;
  /** The same line on the final invoice, where the training is in the past. */
  finalSubtitle?: string;
  /** The buyer's address, as the payment block prints it: two lines. */
  payerLines?: string[];
  /** What one seat costs, net. */
  unitPricePara: Para;
  seats: number;
  place: string;
  /** Days as they are printed: `01.12.2026.` */
  issueDate: string;
  validUntil?: string;
  paidDate?: string;
  supplyDate?: string;
  proformaNumber?: string;
  proformaDate?: string;
  advanceNumber?: string;
  advanceDate?: string;
  statementNumber?: string;
  paymentCode: string;
  footer: string;
  logo: { mime: string; data: string };
  columns: unknown[];
}

const HISTORY_COLUMNS = [
  { key: 'date', width: 24, numeric: true },
  { key: 'basis' },
  { key: 'method', width: 48, muted: true },
  { label: 'Iznos (RSD)', align: 'right', width: 30, numeric: true },
];

/** The logo and the column widths both documents share, read from the package. */
export async function invoiceAssets(): Promise<{
  logo: { mime: string; data: string };
  columns: unknown[];
}> {
  const root = path.join(process.cwd(), 'documents');
  const logo = await readFile(path.join(root, 'assets', 'logo-akademija.svg'));
  const sample = JSON.parse(
    await readFile(path.join(root, 'samples', 'invoices', 'predracun.json'), 'utf8'),
  ) as { document: { columns: unknown[] } };
  return {
    logo: { mime: 'image/svg+xml', data: logo.toString('base64') },
    columns: sample.document.columns,
  };
}

function base(input: InvoiceInput, type: string, title: string): Record<string, unknown> {
  return {
    type,
    schemaVersion: '1',
    locale: { lang: 'sr', script: 'Latn' },
    issuer: { name: input.seller.name, email: input.seller.email, logo: { asset: 'logo' } },
    options: { pdfStandard: 'a-2b' },
    assets: { logo: input.logo },
    document: {
      title,
      footer: input.footer,
      columns: input.columns,
      parties: [
        { label: 'Prodavac', lines: input.seller.lines },
        { label: 'Kupac', lines: input.buyer.lines },
      ],
    },
  };
}

function courseRow(
  text: string,
  sub: string,
  quantity: number,
  unit: string,
  unitPrice: Para,
  amount: Para,
): unknown[] {
  return [
    { text, sub },
    String(quantity),
    unit,
    formatRsd(unitPrice),
    '/',
    formatRsd(amount),
    `${VAT_RATE}%`,
  ];
}

export interface Amounts {
  net: Para;
  vat: Para;
  gross: Para;
}

export function amountsFor(input: InvoiceInput): Amounts {
  const net = input.unitPricePara * input.seats;
  const vat = vatOnNet(net);
  return { net, vat, gross: net + vat };
}

/** The pro forma: what a buyer pays against. */
export function proformaDocument(
  input: InvoiceInput & { number: string },
): Record<string, unknown> {
  const { net, vat, gross } = amountsFor(input);
  const reference = referenceFor(input.number);
  const document = base(input, 'invoice.proforma', 'Predračun').document as Record<string, unknown>;

  document.rows = [
    { label: 'Broj predračuna', lines: [input.number], numeric: true },
    { key: 'issueDate', lines: [input.issueDate], numeric: true },
    ...(input.validUntil ? [{ label: 'Važi do', lines: [input.validUntil], numeric: true }] : []),
    { key: 'placeOfIssue', lines: [input.place], numeric: true },
  ];
  document.items = [
    courseRow(
      `Obuka: ${input.courseTitle}`,
      input.courseSubtitle,
      input.seats,
      'polaznik',
      input.unitPricePara,
      net,
    ),
  ];
  document.totals = [
    { label: `Zbir stavki, stopa ${VAT_RATE}%`, value: formatRsd(net) },
    { label: `Ukupna osnovica, stopa ${VAT_RATE}%`, value: formatRsd(net) },
    { label: `Ukupan PDV, stopa ${VAT_RATE}%`, value: formatRsd(vat) },
    { label: 'Ukupan iznos predračuna', value: formatRsd(gross), style: 'subtotal' },
    { label: 'Iznos za uplatu', value: formatRsd(gross, true), style: 'payable' },
  ];
  document.notes = [
    'Predračun nije poreska isprava.',
    'Po prijemu uplate šaljemo Vam potvrdu imejlom i izdajemo avansnu fakturu, a mesta na obuci su potvrđena.',
    `Pri uplati navedite model 97 i poziv na broj ${reference.slice(0, 2)} ${reference.slice(2)}, kako bismo uplatu odmah povezali sa predračunom.`,
  ];

  const payment: Record<string, unknown> = {
    kind: 'qr',
    subtitle: `Predračun ${input.number}`,
    rows: [
      {
        key: 'payee',
        lines: [input.seller.name, `${input.seller.street}, ${input.seller.city}`],
      },
      { key: 'payeeAccount', lines: [input.seller.account], numeric: true },
      { key: 'amount', lines: [formatRsd(gross, true)], numeric: true },
      { key: 'paymentCode', lines: [input.paymentCode], numeric: true },
      {
        key: 'modelAndReference',
        lines: [`97 ${reference}`],
        numeric: true,
      },
      { key: 'paymentPurpose', lines: [`Uplata po predračunu ${input.number}`] },
      { key: 'payer', lines: input.payerLines ?? input.buyer.lines.slice(0, 2) },
    ],
  };

  // Above three hundred thousand dinars the instant-payment scheme has no
  // QR, so the page carries the payment details and nothing to scan.
  if (qrAllowed(gross)) {
    payment.qr = {
      ips: ipsPayload({
        account: input.seller.account,
        payeeName: input.seller.name,
        amountPara: gross,
        paymentCode: input.paymentCode,
        purpose: `Predracun ${input.number}`,
        reference,
      }),
    };
  }

  document.payment = payment;
  return { ...base(input, 'invoice.proforma', 'Predračun'), document };
}

/** The advance invoice: the tax is computed out of the money that arrived. */
export function advanceDocument(
  input: InvoiceInput & { number: string; receivedPara: Para },
): Record<string, unknown> {
  const gross = input.receivedPara;
  const vat = vatFromGross(gross);
  const net = gross - vat;
  const document = base(input, 'invoice.advance', 'Avansna faktura').document as Record<
    string,
    unknown
  >;
  const paid = input.paidDate ?? input.issueDate;

  document.rows = [
    { key: 'invoiceNumber', lines: [input.number], numeric: true },
    { key: 'issueDate', lines: [paid], numeric: true },
    { label: 'Datum prijema avansa', lines: [paid], numeric: true },
    { key: 'placeOfIssue', lines: [input.place], numeric: true },
    ...(input.proformaNumber
      ? [
          {
            label: 'Predračun',
            lines: [`${input.proformaNumber} od ${input.proformaDate ?? input.issueDate}`],
            numeric: true,
          },
        ]
      : []),
  ];
  document.items = [
    courseRow(
      `Avans za obuku: ${input.courseTitle}`,
      `Po predračunu ${input.proformaNumber ?? ''} · ${input.seats} polaznika · obuka ${input.supplyDate ?? ''}`.trim(),
      1,
      'usluga',
      net,
      net,
    ),
  ];
  document.totals = [
    { label: `Osnovica primljenog avansa, stopa ${VAT_RATE}%`, value: formatRsd(net) },
    { label: `PDV na avans, stopa ${VAT_RATE}%`, value: formatRsd(vat) },
    { label: 'Ukupan iznos avansa', value: formatRsd(gross, true), style: 'payable' },
  ];
  document.notes = [
    'Datum nastanka poreske obaveze je datum prijema avansa.',
    `PDV je obračunat iz primljenog iznosa (${formatRsd(gross, true)} sa PDV-om).`,
    'Po održanoj obuci izdajemo konačnu fakturu, u kojoj se primljeni avans odbija.',
    'Faktura je izdata u elektronskom obliku i punovažna je bez potpisa i pečata.',
  ];
  document.payment = {
    kind: 'received',
    subtitle: `Avansna faktura ${input.number}`,
    receipt: { title: 'Avans primljen', date: paid },
    history: {
      key: 'paymentHistory',
      columns: HISTORY_COLUMNS,
      rows: [
        [
          paid,
          `Uplata po predračunu ${input.proformaNumber ?? ''}`.trim(),
          `Uplata na račun${input.statementNumber ? `, izvod ${input.statementNumber}` : ''}`,
          formatRsd(gross),
        ],
      ],
      summary: [
        { label: 'Ukupan iznos avansa', value: formatRsd(gross) },
        { key: 'totalPaid', value: formatRsd(-gross) },
      ],
      closing: { key: 'remainingDue', value: formatRsd(0) },
    },
  };
  return { ...base(input, 'invoice.advance', 'Avansna faktura'), document };
}

/** The final invoice, with the advance deducted. */
export function finalDocument(
  input: InvoiceInput & { number: string; advancePara: Para },
): Record<string, unknown> {
  const { net, vat, gross } = amountsFor(input);
  const advanceGross = input.advancePara;
  const advanceVat = vatFromGross(advanceGross);
  const advanceNet = advanceGross - advanceVat;
  const dueNet = net - advanceNet;
  const dueVat = vat - advanceVat;
  const due = gross - advanceGross;
  const supply = input.supplyDate ?? input.issueDate;
  const paid = input.paidDate ?? supply;

  const document = base(input, 'invoice.final', 'Konačna faktura').document as Record<
    string,
    unknown
  >;
  document.rows = [
    { key: 'invoiceNumber', lines: [input.number], numeric: true },
    { key: 'issueDate', lines: [supply], numeric: true },
    { key: 'supplyDate', lines: [supply], numeric: true },
    { key: 'placeOfIssue', lines: [input.place], numeric: true },
    ...(input.advanceNumber
      ? [
          {
            label: 'Avansne fakture',
            lines: [`${input.advanceNumber} od ${input.advanceDate ?? paid}`],
            numeric: true,
          },
        ]
      : []),
    ...(input.proformaNumber
      ? [
          {
            label: 'Predračun',
            lines: [`${input.proformaNumber} od ${input.proformaDate ?? input.issueDate}`],
            numeric: true,
          },
        ]
      : []),
  ];
  document.items = [
    courseRow(
      `Obuka: ${input.courseTitle}`,
      input.finalSubtitle ?? input.courseSubtitle,
      input.seats,
      'polaznik',
      input.unitPricePara,
      net,
    ),
  ];
  document.totals = [
    { label: `Zbir stavki, stopa ${VAT_RATE}%`, value: formatRsd(net) },
    { label: `Ukupna osnovica, stopa ${VAT_RATE}%`, value: formatRsd(net) },
    { label: `Ukupan PDV, stopa ${VAT_RATE}%`, value: formatRsd(vat) },
    { label: 'Ukupan iznos fakture', value: formatRsd(gross), style: 'subtotal' },
    { label: 'Umanjenje za avans', style: 'group' },
    { label: `Osnovica po avansu, stopa ${VAT_RATE}%`, value: formatRsd(-advanceNet) },
    { label: `PDV po avansu, stopa ${VAT_RATE}%`, value: formatRsd(-advanceVat) },
    {
      label: `Ukupna osnovica umanjena za avans, stopa ${VAT_RATE}%`,
      value: formatRsd(dueNet),
      style: 'rule',
    },
    { label: `Ukupan PDV umanjen za avans, stopa ${VAT_RATE}%`, value: formatRsd(dueVat) },
    { label: 'Iznos za uplatu', value: formatRsd(due, true), style: 'payable' },
  ];
  document.notes = [
    'Datum nastanka poreske obaveze je datum prometa usluge.',
    due === 0
      ? `Faktura je u celosti plaćena avansom po avansnoj fakturi ${input.advanceNumber ?? ''}.`.trim()
      : `Preostali iznos za uplatu je ${formatRsd(due, true)}.`,
    'Faktura je izdata u elektronskom obliku i punovažna je bez potpisa i pečata.',
  ];
  document.payment = {
    kind: 'received',
    subtitle: `Konačna faktura ${input.number}`,
    receipt: { title: due === 0 ? 'Plaćeno' : 'Delimično plaćeno', date: paid },
    history: {
      key: 'paymentHistory',
      columns: HISTORY_COLUMNS,
      rows: [
        [
          paid,
          `Avans po avansnoj fakturi ${input.advanceNumber ?? ''}`.trim(),
          `Uplata na račun${input.statementNumber ? `, izvod ${input.statementNumber}` : ''}`,
          formatRsd(advanceGross),
        ],
      ],
      summary: [
        { label: 'Ukupan iznos fakture', value: formatRsd(gross) },
        { key: 'totalPaid', value: formatRsd(-advanceGross) },
      ],
      closing: { key: 'remainingDue', value: formatRsd(due) },
    },
  };
  return { ...base(input, 'invoice.final', 'Konačna faktura'), document };
}

/**
 * The document as it is kept on the row, without its pictures.
 *
 * What is worth keeping is the data the invoice was drawn from: the parties,
 * the lines, the totals, the reference. The logo is a file in this
 * repository, the same on every invoice, and base64 of it is ninety
 * kilobytes: kept per row it would be most of the database and none of the
 * meaning. `invoiceAssets()` puts it back when a file is drawn again.
 */
export function stored(document: Record<string, unknown>): string {
  const { assets: _assets, ...rest } = document;
  return JSON.stringify(rest);
}
