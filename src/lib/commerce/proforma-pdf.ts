import { readFile } from 'node:fs/promises';
import path from 'node:path';
import QRCode from 'qrcode';
import { renderDocument, typstConfigured, type RenderResult } from '@/lib/academy/documents/render';
import { formatDate, formatMoney } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import type { Proforma } from './proforma';

/**
 * The pro forma as a PDF, rendered by the same engine as the documents.
 *
 * The page is still the thing a reader looks at. This is the file they
 * attach to an e-mail or hand to a bookkeeper, and it exists because Typst
 * is now part of the platform: the objection to a generated PDF used to be
 * that it meant a headless browser in production or a mangled "š", and
 * neither is true of a typesetter with the fonts inside it.
 *
 * Nothing is computed here. Everything comes from the same `Proforma` the
 * page renders, so the two cannot say different things.
 */

export interface ProformaLabels {
  notAnInvoice: string;
  issued: string;
  validUntil: string;
  payee: string;
  buyer: string;
  description: string;
  amount: string;
  perMonth: string;
  perYear: string;
  seats: (count: number, unit: string) => string;
  vat: (rate: number) => string;
  total: string;
  noVat: string;
  howToPay: string;
  account: string;
  bank: string;
  purpose: string;
  reference: string;
  qrNote: string;
  issuedBy: (who: string) => string;
  writtenOnly: string;
  pibIs: (value: string) => string;
  mbIs: (value: string) => string;
}

interface Row {
  title: string;
  note: string;
  amount: string;
  strong: boolean;
}

/** What the template reads. Plain strings: the typesetter formats nothing. */
export function proformaData(
  proforma: Proforma,
  locale: Locale,
  labels: ProformaLabels,
): Record<string, unknown> {
  const payee = [
    proforma.payee.name,
    proforma.payee.address,
    proforma.payee.city,
    proforma.payee.pib ? labels.pibIs(proforma.payee.pib) : null,
    proforma.payee.mb ? labels.mbIs(proforma.payee.mb) : null,
  ].filter((line): line is string => Boolean(line));

  const buyer = [
    proforma.buyer.name,
    proforma.buyer.address,
    proforma.buyer.city,
    proforma.buyer.pib ? labels.pibIs(proforma.buyer.pib) : null,
    proforma.buyer.mb ? labels.mbIs(proforma.buyer.mb) : null,
    proforma.buyer.email,
  ].filter((line): line is string => Boolean(line));

  const rows: Row[] = [
    {
      title: proforma.planName,
      note: [
        proforma.period === 'year'
          ? labels.perYear
          : proforma.period === 'month'
            ? labels.perMonth
            : '',
        proforma.quantity && proforma.quantity > 1
          ? labels.seats(proforma.quantity, formatMoney(proforma.unitAmount ?? 0, locale))
          : '',
      ]
        .filter(Boolean)
        .join(' · '),
      amount: formatMoney(proforma.amount, locale),
      strong: false,
    },
  ];

  if (proforma.vat) {
    rows.push({
      title: labels.vat(proforma.vat.rate),
      note: '',
      amount: formatMoney(proforma.vat.amount, locale),
      strong: false,
    });
  }

  rows.push({
    title: labels.total,
    note: proforma.vat ? '' : labels.noVat,
    amount: formatMoney(proforma.total, locale),
    strong: true,
  });

  const payment = [
    proforma.payee.account ? { label: labels.account, value: proforma.payee.account } : null,
    proforma.payee.bankName ? { label: labels.bank, value: proforma.payee.bankName } : null,
    proforma.purpose ? { label: labels.purpose, value: proforma.purpose } : null,
    proforma.reference ? { label: labels.reference, value: proforma.reference } : null,
    { label: labels.amount, value: formatMoney(proforma.total, locale) },
  ].filter((pair): pair is { label: string; value: string } => Boolean(pair));

  return {
    number: proforma.number,
    notAnInvoice: labels.notAnInvoice,
    issuedLabel: labels.issued,
    validLabel: labels.validUntil,
    issuedAt: formatDate(proforma.issuedAt, locale),
    validUntil: formatDate(proforma.validUntil, locale),
    payeeLabel: labels.payee,
    buyerLabel: labels.buyer,
    payee,
    buyer,
    descriptionLabel: labels.description,
    amountLabel: labels.amount,
    rows,
    howToPayLabel: labels.howToPay,
    payment,
    hasQr: Boolean(proforma.ips),
    qrNote: proforma.ips ? labels.qrNote : '',
    signatory: proforma.signatory ? labels.issuedBy(proforma.signatory) : '',
    contact: labels.writtenOnly,
  };
}

const TEMPLATE = path.join(process.cwd(), 'src/lib/commerce/templates/predracun.typ');

export function proformaPdfAvailable(): boolean {
  return typstConfigured();
}

export async function renderProformaPdf(options: {
  proforma: Proforma;
  locale: Locale;
  labels: ProformaLabels;
}): Promise<RenderResult> {
  const source = await readFile(TEMPLATE, 'utf8');
  const qr = options.proforma.ips
    ? await QRCode.toString(options.proforma.ips, {
        type: 'svg',
        margin: 0,
        errorCorrectionLevel: 'M',
      })
    : null;

  return renderDocument({
    source,
    data: proformaData(options.proforma, options.locale, options.labels),
    files: qr ? { 'qr.svg': Buffer.from(qr, 'utf8') } : {},
    // A pro forma is kept with the books, so it is archivable by default.
    standard: 'a-2b',
  });
}
