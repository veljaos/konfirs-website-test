/**
 * The UBL document SEF reads.
 *
 * Serbia's system of electronic invoices takes UBL 2.1 in the European
 * EN 16931 shape with the Serbian customization on top, and refuses anything
 * that misses one of its own rules. Every rule written into this file was
 * learned from the demo host's own refusals, not from memory:
 *
 *  - an advance invoice (386) must carry no `cac:Delivery` date, because the
 *    service has not been given yet;
 *  - its VAT point is the day of payment (432), not the day of supply (35),
 *    for the same reason;
 *  - its line quantity must be exactly one: an advance is one amount, not so
 *    many seats;
 *  - a final invoice that closes an advance must carry the Serbian extension
 *    `SrbDtExt`, with the advance's number and the totals reduced by it, and
 *    must then name the longer specification identifier;
 *  - inside `cac:TaxTotal`, `cbc:TaxAmount` comes before `cac:TaxSubtotal`;
 *  - `cac:LegalMonetaryTotal` must end with `cbc:PayableAmount`.
 *
 * One rule is not ours to satisfy: SEF refuses a final invoice while the
 * advance it closes has not been approved by the buyer there. That is why
 * sending is retried rather than attempted once.
 *
 * Amounts are kept in para everywhere else in this folder and printed here
 * with two decimals and a full stop, because that is what XML wants. The
 * numbers are not recomputed: they are the same ones the PDF prints, so a
 * figure in SEF and a figure on paper cannot drift apart.
 */

import { VAT_RATE, type Para } from './money';

/** The specification identifier, without and with the extension. */
export const CUSTOMIZATION = 'urn:cen.eu:en16931:2017#compliant#urn:mfin.gov.rs:srbdt:2022';
export const CUSTOMIZATION_WITH_EXTENSION = `${CUSTOMIZATION}#conformant#urn:mfin.gov.rs:srbdtext:2022`;

/** `http://mfin.gov.rs/srbdt/srbdtext`, the extension's own namespace. */
export const EXTENSION_NS = 'http://mfin.gov.rs/srbdt/srbdtext';

/**
 * The invoice type code.
 *
 * `380` is an ordinary invoice, `386` an advance one. SEF reads the code to
 * decide which of the two it is, and a final invoice that closes an advance
 * is still a `380`.
 */
export const INVOICE_TYPE = { final: '380', advance: '386' } as const;

/**
 * When the VAT falls due. `35` is the day of supply, which is the rule for a
 * service; `432` is the day of payment, which is the rule for an advance.
 */
export const VAT_POINT = { supply: '35', payment: '432' } as const;

export interface UblParty {
  name: string;
  /** PIB, nine digits, without the `RS` prefix. */
  pib: string;
  /** Matični broj, eight digits. */
  mb?: string | null;
  street?: string | null;
  city?: string | null;
  postalCode?: string | null;
  email?: string | null;
  /** True when the party charges VAT. A seller outside the VAT system does not. */
  inVat?: boolean;
}

export interface UblInvoice {
  number: string;
  /** `2026-12-18`. */
  issueDate: string;
  /** The day the service was given. Not printed on an advance invoice. */
  supplyDate: string;
  dueDate?: string | null;
  type: (typeof INVOICE_TYPE)[keyof typeof INVOICE_TYPE];
  seller: UblParty;
  buyer: UblParty;
  /** Poziv na broj, model 97. */
  reference?: string | null;
  account?: string | null;
  lines: { name: string; quantity: number; unitPricePara: Para; netPara: Para }[];
  netPara: Para;
  vatPara: Para;
  grossPara: Para;
  /** What an earlier advance already paid, subtracted from what is due. */
  prepaidPara?: Para;
  /** The advance invoice a final one closes. */
  closes?: { number: string; issueDate: string; netPara: Para; vatPara: Para } | null;
  note?: string | null;
}

/** `2.880.000` para printed as `28800.00`. */
export function ublAmount(para: Para): string {
  const sign = para < 0 ? '-' : '';
  const whole = Math.floor(Math.abs(para) / 100);
  const fraction = Math.abs(para) % 100;
  return `${sign}${String(whole)}.${String(fraction).padStart(2, '0')}`;
}

/** XML has five characters it cannot hold raw. */
export function xmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function tag(name: string, value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') return '';
  return `<${name}>${xmlText(String(value))}</${name}>`;
}

function money(name: string, para: Para): string {
  return `<${name} currencyID="RSD">${ublAmount(para)}</${name}>`;
}

/** `S`, twenty per cent, the ordinary domestic rate. */
function taxCategory(): string {
  return [
    '<cac:TaxCategory>',
    '<cbc:ID>S</cbc:ID>',
    `<cbc:Percent>${String(VAT_RATE)}</cbc:Percent>`,
    '<cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>',
    '</cac:TaxCategory>',
  ].join('');
}

/** A whole `cac:TaxTotal`: the total first, then the one subtotal. */
function taxTotal(netPara: Para, vatPara: Para): string {
  return [
    '<cac:TaxTotal>',
    money('cbc:TaxAmount', vatPara),
    '<cac:TaxSubtotal>',
    money('cbc:TaxableAmount', netPara),
    money('cbc:TaxAmount', vatPara),
    taxCategory(),
    '</cac:TaxSubtotal>',
    '</cac:TaxTotal>',
  ].join('');
}

function party(role: 'AccountingSupplierParty' | 'AccountingCustomerParty', p: UblParty): string {
  const lines = [
    `<cac:${role}>`,
    '<cac:Party>',
    // The endpoint is how SEF routes a document to a company: the PIB, with
    // scheme 9948, which is Serbia's in the European list.
    `<cbc:EndpointID schemeID="9948">${xmlText(p.pib)}</cbc:EndpointID>`,
    '<cac:PartyName>',
    tag('cbc:Name', p.name),
    '</cac:PartyName>',
    '<cac:PostalAddress>',
    tag('cbc:StreetName', p.street),
    tag('cbc:CityName', p.city),
    tag('cbc:PostalZone', p.postalCode),
    '<cac:Country><cbc:IdentificationCode>RS</cbc:IdentificationCode></cac:Country>',
    '</cac:PostalAddress>',
    // A party in the VAT system carries its PIB under the VAT scheme. One
    // outside it says so instead, because an empty VAT identifier and a
    // party that does not charge VAT are not the same thing.
    '<cac:PartyTaxScheme>',
    `<cbc:CompanyID>RS${xmlText(p.pib)}</cbc:CompanyID>`,
    `<cac:TaxScheme><cbc:ID>${p.inVat === false ? 'NOTINVAT' : 'VAT'}</cbc:ID></cac:TaxScheme>`,
    '</cac:PartyTaxScheme>',
    '<cac:PartyLegalEntity>',
    tag('cbc:RegistrationName', p.name),
    tag('cbc:CompanyID', p.mb ?? ''),
    '</cac:PartyLegalEntity>',
    p.email ? `<cac:Contact>${tag('cbc:ElectronicMail', p.email)}</cac:Contact>` : '',
    '</cac:Party>',
    `</cac:${role}>`,
  ];
  return lines.filter(Boolean).join('');
}

/**
 * The Serbian extension: which advance is being used up, and what is left
 * after it. `InvoicedPrepaymentAmmount` is spelled as the published schema
 * spells it, with two m's.
 */
function extension(invoice: UblInvoice): string {
  const closes = invoice.closes;
  if (!closes) return '';
  const leftNet = invoice.netPara - closes.netPara;
  const leftVat = invoice.vatPara - closes.vatPara;
  return [
    '<ext:UBLExtensions><ext:UBLExtension><ext:ExtensionContent>',
    `<sbt:SrbDtExt xmlns:sbt="${EXTENSION_NS}">`,
    '<sbt:InvoicedPrepaymentAmmount>',
    tag('cbc:ID', closes.number),
    taxTotal(closes.netPara, closes.vatPara),
    '</sbt:InvoicedPrepaymentAmmount>',
    '<sbt:ReducedTotals>',
    taxTotal(leftNet, leftVat),
    '<cac:LegalMonetaryTotal>',
    money('cbc:TaxExclusiveAmount', leftNet),
    money('cbc:TaxInclusiveAmount', leftNet + leftVat),
    money('cbc:PayableAmount', leftNet + leftVat),
    '</cac:LegalMonetaryTotal>',
    '</sbt:ReducedTotals>',
    '</sbt:SrbDtExt>',
    '</ext:ExtensionContent></ext:UBLExtension></ext:UBLExtensions>',
  ].join('');
}

/** The whole document, as one string ready to be posted. */
export function buildUbl(invoice: UblInvoice): string {
  const isAdvance = invoice.type === INVOICE_TYPE.advance;
  // An advance invoice is one amount, whatever it was paid for, because SEF
  // refuses any line quantity but one on it.
  const lines = isAdvance
    ? [
        {
          name: invoice.lines[0]?.name ?? 'Avans',
          quantity: 1,
          unitPricePara: invoice.netPara,
          netPara: invoice.netPara,
        },
      ]
    : invoice.lines;

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"',
    ' xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"',
    ' xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"',
    ' xmlns:ext="urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2">',
    // The extensions block is UBL's first child, before anything else.
    extension(invoice),
    tag('cbc:CustomizationID', invoice.closes ? CUSTOMIZATION_WITH_EXTENSION : CUSTOMIZATION),
    tag('cbc:ID', invoice.number),
    tag('cbc:IssueDate', invoice.issueDate),
    invoice.dueDate ? tag('cbc:DueDate', invoice.dueDate) : '',
    tag('cbc:InvoiceTypeCode', invoice.type),
    invoice.note ? tag('cbc:Note', invoice.note) : '',
    tag('cbc:DocumentCurrencyCode', 'RSD'),
    `<cac:InvoicePeriod>${tag('cbc:DescriptionCode', isAdvance ? VAT_POINT.payment : VAT_POINT.supply)}</cac:InvoicePeriod>`,
    invoice.closes
      ? [
          '<cac:BillingReference><cac:InvoiceDocumentReference>',
          tag('cbc:ID', invoice.closes.number),
          tag('cbc:IssueDate', invoice.closes.issueDate),
          '</cac:InvoiceDocumentReference></cac:BillingReference>',
        ].join('')
      : '',
    party('AccountingSupplierParty', invoice.seller),
    party('AccountingCustomerParty', invoice.buyer),
    // No delivery date on an advance invoice: nothing has been delivered.
    isAdvance
      ? ''
      : `<cac:Delivery>${tag('cbc:ActualDeliveryDate', invoice.supplyDate)}</cac:Delivery>`,
    invoice.account
      ? [
          '<cac:PaymentMeans>',
          '<cbc:PaymentMeansCode>30</cbc:PaymentMeansCode>',
          invoice.reference ? tag('cbc:PaymentID', invoice.reference) : '',
          `<cac:PayeeFinancialAccount>${tag('cbc:ID', invoice.account)}</cac:PayeeFinancialAccount>`,
          '</cac:PaymentMeans>',
        ].join('')
      : '',
    taxTotal(invoice.netPara, invoice.vatPara),
    '<cac:LegalMonetaryTotal>',
    money('cbc:LineExtensionAmount', invoice.netPara),
    money('cbc:TaxExclusiveAmount', invoice.netPara),
    money('cbc:TaxInclusiveAmount', invoice.grossPara),
    invoice.prepaidPara ? money('cbc:PrepaidAmount', invoice.prepaidPara) : '',
    money('cbc:PayableAmount', invoice.grossPara - (invoice.prepaidPara ?? 0)),
    '</cac:LegalMonetaryTotal>',
    ...lines.map((line, index) =>
      [
        '<cac:InvoiceLine>',
        tag('cbc:ID', String(index + 1)),
        `<cbc:InvoicedQuantity unitCode="H87">${String(line.quantity)}</cbc:InvoicedQuantity>`,
        money('cbc:LineExtensionAmount', line.netPara),
        '<cac:Item>',
        tag('cbc:Name', line.name),
        '<cac:ClassifiedTaxCategory>',
        '<cbc:ID>S</cbc:ID>',
        `<cbc:Percent>${String(VAT_RATE)}</cbc:Percent>`,
        '<cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>',
        '</cac:ClassifiedTaxCategory>',
        '</cac:Item>',
        `<cac:Price>${money('cbc:PriceAmount', line.unitPricePara)}</cac:Price>`,
        '</cac:InvoiceLine>',
      ].join(''),
    ),
    '</Invoice>',
  ];
  return body.filter(Boolean).join('');
}
