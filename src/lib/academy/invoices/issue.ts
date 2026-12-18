import { createHash } from 'node:crypto';
import type { Payload } from 'payload';
import { payloadClient } from '@/lib/payload/client';
import { billingDetails } from '@/lib/commerce/billing';
import { renderInvoice } from '@/lib/commerce/folio';
import { refId, relationId } from '@/lib/payload/ids';
import { calendarDay, today } from '@/lib/time/day';
import { academySettings } from '../settings';
import {
  stored,
  advanceDocument,
  amountsFor,
  finalDocument,
  invoiceAssets,
  proformaDocument,
  type InvoiceInput,
} from './build';
import { ipsPayload, qrAllowed } from './ips';
import { referenceFor } from './model97';
import { allocateInvoice } from './series';
import { toPara, vatFromGross } from './money';

/**
 * Issuing an invoice.
 *
 * Three documents, one path: the row is written with the next number in its
 * series, Liro Folio draws it, and the file and the JSON it was drawn from
 * are kept on the row. What was printed is kept with it, so changing a
 * setting tomorrow changes tomorrow's invoices and not yesterday's.
 */

export type InvoiceOutcome =
  | { ok: true; id: number | string; number: string; alreadyThere: boolean }
  | { ok: false; reason: 'no-order' | 'not-configured' | 'engine' | 'no-amount'; detail?: string };

type Row = Record<string, unknown> & { id: number | string };

/** `01.12.2026.`, the way an invoice prints a day. */
export function printDay(day: string): string {
  const [year, month, date] = calendarDay(day).split('-');
  return `${Number(date)}.${Number(month)}.${year}.`.replace(/^(\d)\./, '0$1.');
}

function fileHash(bytes: Buffer | Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}

/**
 * The account an invoice is paid into: the one in use on the day it is
 * issued, and marked as the Akademija's. A document keeps the account it
 * was issued with, which is why this is a lookup by day rather than a field.
 */
export async function accountForDay(
  payload: Payload,
  day: string,
): Promise<{ number: string; bank: string } | null> {
  const found = await payload.find({
    collection: 'bankAccounts',
    where: {
      and: [
        { forAcademy: { equals: true } },
        { inUseFrom: { less_than_equal: `${day}T23:59:59.999Z` } },
      ],
    },
    sort: '-inUseFrom',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const row = found.docs[0] as unknown as { number?: unknown; bank?: unknown } | undefined;
  return row?.number ? { number: String(row.number), bank: String(row.bank ?? '') } : null;
}

/** Everything about the buyer and the training, read once per invoice. */
async function inputFor(payload: Payload, order: Row): Promise<InvoiceInput | null> {
  const billing = await billingDetails();
  const settings = await academySettings();
  const assets = await invoiceAssets();
  // The account in use today, from the admin. The one on the billing global
  // is the company's general account and is the fallback.
  const account = await accountForDay(payload, today());

  const courseId = relationId(order.course);
  const course = courseId
    ? ((await payload
        .findByID({
          collection: 'courses',
          id: courseId,
          locale: 'sr',
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null)) as unknown as Row | null)
    : null;

  // The other thing an order can be: a subscription to a plan. One predračun
  // series covers both, because a company keeps one series per document type
  // and not one per product.
  // `relationId`, not `refId`: an order is a training or a subscription, so
  // one of the two is always empty and that is not a fault.
  const planId = relationId(order.plan);
  const plan = planId
    ? ((await payload
        .findByID({
          collection: 'plans',
          id: planId,
          locale: 'sr',
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null)) as unknown as Row | null)
    : null;

  const seats = Math.max(1, Number(order.seats ?? 1));
  // The order's amount is written in dinars, the way it is shown and the way
  // a bank statement writes one. Everything inside an invoice is counted in
  // para, so it is converted once, here.
  const gross = toPara(Number(order.amount ?? 0));
  if (!Number.isFinite(gross) || gross <= 0) return null;
  // What the order holds is the gross: the price a buyer was shown. The net
  // per seat is what the invoice's lines are built from.
  const net = gross - vatFromGross(gross);

  const buyer = (order.buyer ?? {}) as Record<string, string | null>;
  const buyerLines = [
    String(buyer.name ?? ''),
    ...(buyer.address ? [String(buyer.address)] : []),
    ...(buyer.city ? [String(buyer.city)] : []),
    ...(buyer.pib ? [`PIB: ${String(buyer.pib)}`] : []),
    ...(buyer.mb ? [`MB: ${String(buyer.mb)}`] : []),
  ].filter(Boolean);

  const hours = typeof course?.hours === 'number' ? course.hours : null;
  const startsOn = typeof course?.startsOn === 'string' ? printDay(course.startsOn) : null;
  const period = plan?.period === 'year' ? 'godišnje' : 'mesečno';
  const subtitleParts = course
    ? [
        'Konfirs Akademija',
        hours ? `${hours} časa` : null,
        `uživo, ${settings.place}`,
        startsOn,
      ].filter(Boolean)
    : plan
      ? ['Liro Business Apps', `pretplata, ${period}`]
      : [];

  return {
    seller: {
      name: billing.companyName ?? 'Konfirs d.o.o. Beograd',
      email: settings.senderEmail,
      account: account?.number ?? billing.bankAccount ?? '',
      street: billing.address ?? '',
      city: billing.city ?? '',
      lines: [
        billing.companyName ?? '',
        billing.address ?? '',
        billing.city ?? '',
        billing.pib ? `PIB: ${billing.pib}` : '',
        billing.mb ? `MB: ${billing.mb}` : '',
        account?.number || billing.bankAccount
          ? `Tekući račun: ${account?.number ?? billing.bankAccount ?? ''}`
          : '',
        settings.senderEmail,
      ].filter(Boolean),
    },
    buyer: { name: String(buyer.name ?? ''), lines: buyerLines },
    courseTitle: String(course?.title ?? plan?.name ?? 'Usluga'),
    courseSubtitle: subtitleParts.join(' · '),
    finalSubtitle: course
      ? [
          'Konfirs Akademija',
          hours ? `${hours} časa` : null,
          startsOn ? `održana ${startsOn} u ${settings.place}u` : null,
        ]
          .filter(Boolean)
          .join(' · ')
      : subtitleParts.join(' · '),
    unitPricePara: Math.round(net / seats),
    seats,
    place: settings.place,
    issueDate: printDay(String(order.createdAt ?? today())),
    validUntil: order.validUntil ? printDay(String(order.validUntil)) : undefined,
    paymentCode: billing.paymentCode ?? '221',
    footer: `${billing.companyName ?? ''} · Konfirs Akademija · MB: ${billing.mb ?? ''} · PIB: ${billing.pib ?? ''} · ${settings.senderEmail}`,
    logo: assets.logo,
    columns: assets.columns,
  };
}

/**
 * The SEF group an invoice starts life with.
 *
 * An invoice for a buyer registered in SEF is marked as waiting the moment
 * it is issued, before anything is sent. That is what makes it visible in
 * the admin list even when there is no key and nothing can be sent: the row
 * says plainly that this invoice still has to reach SEF.
 */
function sefGroup(required: boolean | undefined): Record<string, unknown> {
  return required
    ? { required: true, status: 'ceka', attempts: 0 }
    : { required: false, status: 'nije-potrebno', attempts: 0 };
}

/** The pro forma a buyer pays against. One per order. */
export async function issueProforma(orderId: number | string): Promise<InvoiceOutcome> {
  const payload = await payloadClient();
  const order = (await payload
    .findByID({ collection: 'orders', id: orderId, depth: 0, overrideAccess: true })
    .catch(() => null)) as unknown as Row | null;
  if (!order) return { ok: false, reason: 'no-order' };

  const existing = await payload.find({
    collection: 'invoices',
    where: { and: [{ order: { equals: orderId } }, { series: { equals: 'P' } }] },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  // A row that already carries its file is done. A row without one is a
  // number that was taken and a drawing that did not finish: the engine was
  // unreachable, or it refused. That number is spent either way, because the
  // series has to be gapless, so the drawing is tried again onto the same
  // number rather than a new one being taken.
  const already = existing.docs[0] as Row | undefined;
  if (already?.file) {
    return { ok: true, id: already.id, number: String(already.number), alreadyThere: true };
  }

  const input = await inputFor(payload, order);
  if (!input) return { ok: false, reason: 'no-amount' };

  // The number first, then the document that prints it.
  const day = today();
  const year = Number(day.slice(0, 4));
  const allocated = already
    ? { id: already.id, number: String(already.number), counter: Number(already.counter) }
    : await allocateInvoice(payload, {
        series: 'P',
        year,
        data: {
          order: order.id,
          user: refId(order.user),
          issuedOn: day,
          amountNet: amountsFor(input).net,
          amountVat: amountsFor(input).vat,
          amountGross: amountsFor(input).gross,
        },
      });

  const amounts = amountsFor(input);
  const reference = referenceFor(allocated.number);
  const document = proformaDocument({ ...input, number: allocated.number });
  const ips = qrAllowed(amounts.gross)
    ? ipsPayload({
        account: input.seller.account,
        payeeName: input.seller.name,
        amountPara: amounts.gross,
        paymentCode: input.paymentCode,
        purpose: `${order.plan ? 'Pretplata' : 'Obuka'} po predracunu ${allocated.number}`,
        reference,
      })
    : null;

  const rendered = await renderInvoice(document);
  if (!rendered.ok) {
    await payload.update({
      collection: 'invoices',
      id: allocated.id,
      data: { document: stored(document), reference, ipsPayload: ips },
      overrideAccess: true,
    });
    // The number is spent whether or not the drawing finished, so the order
    // carries it either way. Without this the order kept no number at all
    // when the engine was unreachable, and the buyer had a predračun they
    // could not be told about; the page and the download route both draw it
    // again, onto this same number.
    await payload.update({
      collection: 'orders',
      id: order.id,
      data: { proformaNumber: allocated.number, paymentReference: reference, ipsQr: ips ?? '' },
      overrideAccess: true,
    });
    return {
      ok: false,
      reason: rendered.reason === 'not-configured' ? 'not-configured' : 'engine',
      detail: rendered.detail,
    };
  }

  const file = await payload.create({
    collection: 'certificateFiles',
    data: { sha256: fileHash(rendered.pdf) },
    file: {
      data: rendered.pdf,
      name: `${allocated.number}.pdf`,
      mimetype: 'application/pdf',
      size: rendered.pdf.byteLength,
    },
    overrideAccess: true,
  });

  await payload.update({
    collection: 'invoices',
    id: allocated.id,
    data: {
      document: stored(document),
      reference,
      ipsPayload: ips,
      file: file.id,
      sha256: fileHash(rendered.pdf),
    },
    overrideAccess: true,
  });

  // The order carries what the document carries: the same number, the same
  // reference and the same QR, so a figure on the screen and a figure in the
  // file cannot drift apart.
  await payload.update({
    collection: 'orders',
    id: order.id,
    data: { proformaNumber: allocated.number, paymentReference: reference, ipsQr: ips ?? '' },
    overrideAccess: true,
  });

  return { ok: true, id: allocated.id, number: allocated.number, alreadyThere: false };
}

/** The advance invoice, issued the day the money arrives. */
export async function issueAdvance(options: {
  orderId: number | string;
  receivedPara: number;
  paidDay?: string;
  statementNumber?: string | null;
  /** True when the buyer is registered in SEF, so the invoice belongs there. */
  sefRequired?: boolean;
}): Promise<InvoiceOutcome> {
  const payload = await payloadClient();
  const order = (await payload
    .findByID({ collection: 'orders', id: options.orderId, depth: 0, overrideAccess: true })
    .catch(() => null)) as unknown as Row | null;
  if (!order) return { ok: false, reason: 'no-order' };

  const existing = await payload.find({
    collection: 'invoices',
    where: { and: [{ order: { equals: options.orderId } }, { series: { equals: 'A' } }] },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const already = existing.docs[0] as Row | undefined;
  if (already) {
    return { ok: true, id: already.id, number: String(already.number), alreadyThere: true };
  }

  const input = await inputFor(payload, order);
  if (!input) return { ok: false, reason: 'no-amount' };

  const proforma = (
    await payload.find({
      collection: 'invoices',
      where: { and: [{ order: { equals: options.orderId } }, { series: { equals: 'P' } }] },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
  ).docs[0] as Row | undefined;

  const paidDay = options.paidDay ?? today();
  const vat = vatFromGross(options.receivedPara);
  const amounts = {
    net: options.receivedPara - vat,
    vat,
    gross: options.receivedPara,
  };
  const day = today();
  const allocated = await allocateInvoice(payload, {
    series: 'A',
    year: Number(day.slice(0, 4)),
    data: {
      order: order.id,
      user: refId(order.user),
      issuedOn: paidDay,
      amountNet: amounts.net,
      amountVat: amounts.vat,
      amountGross: amounts.gross,
      sef: sefGroup(options.sefRequired),
    },
  });

  const document = advanceDocument({
    ...input,
    number: allocated.number,
    receivedPara: options.receivedPara,
    paidDate: printDay(paidDay),
    proformaNumber: proforma ? String(proforma.number) : undefined,
    proformaDate: proforma?.issuedOn ? printDay(String(proforma.issuedOn)) : undefined,
    statementNumber: options.statementNumber ?? undefined,
  });

  return await finish(payload, allocated, document, { orderId: order.id, field: 'invoiceNumber' });
}

/** The final invoice, issued on the day of supply. */
export async function issueFinal(options: {
  orderId: number | string;
  supplyDay?: string;
  /** True when the buyer is registered in SEF, so the invoice belongs there. */
  sefRequired?: boolean;
}): Promise<InvoiceOutcome> {
  const payload = await payloadClient();
  const order = (await payload
    .findByID({ collection: 'orders', id: options.orderId, depth: 0, overrideAccess: true })
    .catch(() => null)) as unknown as Row | null;
  if (!order) return { ok: false, reason: 'no-order' };

  const existing = await payload.find({
    collection: 'invoices',
    where: { and: [{ order: { equals: options.orderId } }, { series: { equals: 'F' } }] },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const already = existing.docs[0] as Row | undefined;
  if (already) {
    return { ok: true, id: already.id, number: String(already.number), alreadyThere: true };
  }

  const input = await inputFor(payload, order);
  if (!input) return { ok: false, reason: 'no-amount' };

  const found = await payload.find({
    collection: 'invoices',
    where: { order: { equals: options.orderId } },
    limit: 10,
    depth: 0,
    overrideAccess: true,
  });
  const rows = found.docs as unknown as Row[];
  const proforma = rows.find((row) => row.series === 'P');
  const advance = rows.find((row) => row.series === 'A');

  const supplyDay = options.supplyDay ?? today();
  const amounts = amountsFor(input);
  const advanceGross = Number(advance?.amountGross ?? 0);
  const day = today();
  const allocated = await allocateInvoice(payload, {
    series: 'F',
    year: Number(day.slice(0, 4)),
    data: {
      order: order.id,
      user: refId(order.user),
      issuedOn: supplyDay,
      supplyDate: supplyDay,
      amountNet: amounts.net,
      amountVat: amounts.vat,
      amountGross: amounts.gross,
      sef: sefGroup(options.sefRequired),
    },
  });

  const document = finalDocument({
    ...input,
    number: allocated.number,
    advancePara: advanceGross,
    supplyDate: printDay(supplyDay),
    paidDate: advance?.issuedOn ? printDay(String(advance.issuedOn)) : undefined,
    advanceNumber: advance ? String(advance.number) : undefined,
    advanceDate: advance?.issuedOn ? printDay(String(advance.issuedOn)) : undefined,
    proformaNumber: proforma ? String(proforma.number) : undefined,
    proformaDate: proforma?.issuedOn ? printDay(String(proforma.issuedOn)) : undefined,
  });

  return await finish(payload, allocated, document, { orderId: order.id, field: null });
}

/** Draw it, keep the file, and say what it is called. */
async function finish(
  payload: Payload,
  allocated: { id: number | string; number: string },
  document: Record<string, unknown>,
  order: { orderId: number | string; field: 'invoiceNumber' | null },
): Promise<InvoiceOutcome> {
  const rendered = await renderInvoice(document);
  if (!rendered.ok) {
    await payload.update({
      collection: 'invoices',
      id: allocated.id,
      data: { document: stored(document) },
      overrideAccess: true,
    });
    return {
      ok: false,
      reason: rendered.reason === 'not-configured' ? 'not-configured' : 'engine',
      detail: rendered.detail,
    };
  }

  const file = await payload.create({
    collection: 'certificateFiles',
    data: { sha256: fileHash(rendered.pdf) },
    file: {
      data: rendered.pdf,
      name: `${allocated.number}.pdf`,
      mimetype: 'application/pdf',
      size: rendered.pdf.byteLength,
    },
    overrideAccess: true,
  });

  await payload.update({
    collection: 'invoices',
    id: allocated.id,
    data: {
      document: stored(document),
      file: file.id,
      sha256: fileHash(rendered.pdf),
    },
    overrideAccess: true,
  });

  if (order.field) {
    await payload.update({
      collection: 'orders',
      id: order.orderId,
      data: { [order.field]: allocated.number },
      overrideAccess: true,
    });
  }

  return { ok: true, id: allocated.id, number: allocated.number, alreadyThere: false };
}
