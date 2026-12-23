import type { Payload } from 'payload';
import { deliver } from '@/lib/email/transport';
import { invoiceEmail } from '@/lib/email/templates';
import { billingDetails } from '@/lib/commerce/billing';
import { refId, relationId } from '@/lib/payload/ids';
import { calendarDay, today } from '@/lib/time/day';
import { academySettings } from '../settings';
import { fileOf } from './file';
import { formatRsd } from './money';
import { buildUbl, INVOICE_TYPE, type UblInvoice } from './ubl';
import { sefConfigured, sendToSef } from './sef';

/**
 * Sending an invoice that has already been issued.
 *
 * Issuing and sending are two different things, and keeping them apart is
 * what makes a retry safe. An invoice is issued once, with its number; it is
 * sent as often as it takes, and `sentAt` records the first time it got
 * through. Nothing about the document changes when it is sent again.
 *
 * Where it goes is decided by the buyer, not by the series. A company
 * registered in SEF receives it through SEF and must not be sent a PDF; a
 * company that is not receives the PDF by e-mail; a natural person receives
 * no invoice at all, which is why no such row is ever created.
 *
 * When SEF cannot be reached, or there is no key, the row is left waiting
 * and visible rather than marked sent. An invoice nobody receives is the one
 * outcome this code is written to prevent.
 */

type Row = Record<string, unknown> & { id: number | string };

export type DeliverOutcome =
  | { ok: true; how: 'email' | 'sef'; alreadySent: boolean; detail?: string }
  | { ok: false; how: 'email' | 'sef'; reason: string };

const SERIES_NAME: Record<string, string> = {
  P: 'Predračun',
  A: 'Avansna faktura',
  F: 'Konačna faktura',
};

/** The e-mail an invoice is sent to: the buyer's own address, else the user's. */
async function addressFor(payload: Payload, order: Row | null): Promise<string> {
  const buyer = (order?.buyer ?? {}) as Record<string, unknown>;
  const given = typeof buyer.email === 'string' ? buyer.email.trim() : '';
  if (given) return given;
  const userId = refId(order?.user);
  if (userId === null) return '';
  const user = (await payload
    .findByID({ collection: 'users', id: userId, depth: 0, overrideAccess: true })
    .catch(() => null)) as { email?: unknown } | null;
  return typeof user?.email === 'string' ? user.email : '';
}

/** Everything the UBL needs, read off the invoice, the order and the settings. */
async function ublFor(payload: Payload, invoice: Row, order: Row): Promise<UblInvoice | null> {
  const billing = await billingDetails();
  const settings = await academySettings();
  const buyer = (order.buyer ?? {}) as Record<string, string | null>;
  const pib = (buyer.pib ?? '').replace(/\D/g, '');
  const sellerPib = String(billing.pib ?? '').replace(/\D/g, '');
  if (pib.length !== 9 || sellerPib.length !== 9) return null;

  const net = Number(invoice.amountNet ?? 0);
  const vat = Number(invoice.amountVat ?? 0);
  const gross = Number(invoice.amountGross ?? 0);
  if (!gross) return null;

  const seats = Math.max(1, Number(order.seats ?? 1));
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
        .catch(() => null)) as Row | null)
    : null;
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
        .catch(() => null)) as Row | null)
    : null;
  const name = String(course?.title ?? plan?.name ?? 'Usluga');

  // A final invoice closes the advance that was issued before it, and says
  // so by naming it. Without that reference SEF cannot subtract one from the
  // other, and the buyer's books show the turnover twice.
  const advance =
    invoice.series === 'F'
      ? ((
          await payload.find({
            collection: 'invoices',
            where: { and: [{ order: { equals: order.id } }, { series: { equals: 'A' } }] },
            limit: 1,
            depth: 0,
            overrideAccess: true,
          })
        ).docs[0] as Row | undefined)
      : undefined;

  const issueDate = calendarDay(String(invoice.issuedOn ?? today()));
  const supplyDate = calendarDay(String(invoice.supplyDate ?? invoice.issuedOn ?? today()));

  return {
    number: String(invoice.number),
    issueDate,
    supplyDate,
    dueDate: issueDate,
    type: invoice.series === 'A' ? INVOICE_TYPE.advance : INVOICE_TYPE.final,
    seller: {
      name: String(billing.companyName ?? ''),
      pib: sellerPib,
      mb: billing.mb ? String(billing.mb).replace(/\D/g, '') : null,
      street: billing.address ? String(billing.address) : null,
      city: billing.city ? String(billing.city) : null,
      email: settings.senderEmail,
    },
    buyer: {
      name: String(buyer.name ?? ''),
      pib,
      mb: buyer.mb ? String(buyer.mb).replace(/\D/g, '') : null,
      street: buyer.address ? String(buyer.address) : null,
      city: buyer.city ? String(buyer.city) : null,
      email: (await addressFor(payload, order)) || null,
    },
    reference: typeof invoice.reference === 'string' ? invoice.reference : null,
    account: billing.bankAccount ? String(billing.bankAccount) : null,
    lines: [{ name, quantity: seats, unitPricePara: Math.round(net / seats), netPara: net }],
    netPara: net,
    vatPara: vat,
    grossPara: gross,
    prepaidPara: advance ? Number(advance.amountGross ?? 0) : 0,
    closes: advance
      ? {
          number: String(advance.number),
          issueDate: calendarDay(String(advance.issuedOn ?? issueDate)),
          netPara: Number(advance.amountNet ?? 0),
          vatPara: Number(advance.amountVat ?? 0),
        }
      : null,
  };
}

/**
 * Send one invoice, wherever it belongs.
 *
 * It answers `alreadySent` rather than sending twice, so a job that runs
 * every hour costs one database read per invoice and nothing else.
 */
export async function deliverInvoice(
  payload: Payload,
  invoiceId: number | string,
  options: { force?: boolean } = {},
): Promise<DeliverOutcome> {
  const invoice = (await payload
    .findByID({ collection: 'invoices', id: invoiceId, depth: 0, overrideAccess: true })
    .catch(() => null)) as Row | null;
  if (!invoice) return { ok: false, how: 'email', reason: 'Fakture nema.' };

  const sef = (invoice.sef ?? {}) as Record<string, unknown>;
  const throughSef = sef.required === true;
  const how = throughSef ? 'sef' : 'email';
  if (invoice.sentAt && !options.force) return { ok: true, how, alreadySent: true };

  const orderId = refId(invoice.order);
  const order = orderId
    ? ((await payload
        .findByID({ collection: 'orders', id: orderId, depth: 0, overrideAccess: true })
        .catch(() => null)) as Row | null)
    : null;
  if (!order) return { ok: false, how, reason: 'Porudžbine nema.' };

  return throughSef
    ? await viaSef(payload, invoice, order)
    : await viaEmail(payload, invoice, order);
}

async function viaSef(payload: Payload, invoice: Row, order: Row): Promise<DeliverOutcome> {
  const sef = (invoice.sef ?? {}) as Record<string, unknown>;
  const attempts = Number(sef.attempts ?? 0) + 1;

  const record = async (data: Record<string, unknown>) => {
    await payload.update({
      collection: 'invoices',
      id: invoice.id,
      data,
      overrideAccess: true,
    });
  };

  if (!sefConfigured()) {
    await record({
      sef: {
        ...sef,
        status: 'ceka',
        attempts,
        lastTriedAt: new Date().toISOString(),
        lastError: 'SEF_API_KEY nije podešen, pa faktura čeka ručno slanje.',
      },
    });
    return { ok: false, how: 'sef', reason: 'SEF_API_KEY nije podešen.' };
  }

  const ubl = await ublFor(payload, invoice, order);
  if (!ubl) {
    await record({
      sef: {
        ...sef,
        status: 'greska',
        attempts,
        lastTriedAt: new Date().toISOString(),
        lastError: 'Nedostaju podaci za UBL: PIB prodavca ili kupca, ili iznos.',
      },
    });
    return { ok: false, how: 'sef', reason: 'Nedostaju podaci za UBL.' };
  }

  // The invoice number is the idempotency key SEF itself keeps, so the same
  // number sent twice gives the same document back instead of a second one.
  const sent = await sendToSef(buildUbl(ubl), { requestId: String(invoice.number) });
  const when = new Date().toISOString();
  if (!sent.ok) {
    await record({
      sef: {
        ...sef,
        status: 'greska',
        attempts,
        lastTriedAt: when,
        lastError:
          `${sent.reason}${sent.status ? ` (${String(sent.status)})` : ''}: ${sent.detail ?? ''}`.slice(
            0,
            4000,
          ),
      },
    });
    return { ok: false, how: 'sef', reason: sent.reason };
  }

  await record({
    sentAt: when,
    sentHow: 'sef',
    sentTo: `SEF · PIB ${ubl.buyer.pib}`,
    sef: {
      ...sef,
      status: 'poslato',
      sefId: sent.sefId,
      sentAt: when,
      attempts,
      lastTriedAt: when,
      lastError: '',
    },
  });
  return { ok: true, how: 'sef', alreadySent: false, detail: sent.sefId };
}

async function viaEmail(payload: Payload, invoice: Row, order: Row): Promise<DeliverOutcome> {
  const to = await addressFor(payload, order);
  if (!to) return { ok: false, how: 'email', reason: 'Nemamo imejl adresu kupca.' };

  const file = await fileOf(payload, invoice);
  if (!file) return { ok: false, how: 'email', reason: 'Fajl fakture nije nacrtan.' };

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
        .catch(() => null)) as Row | null)
    : null;

  const series = String(invoice.series ?? '');
  const message = invoiceEmail({
    number: String(invoice.number),
    kindName: SERIES_NAME[series] ?? 'Faktura',
    what: String(course?.title ?? 'usluga'),
    amount: formatRsd(Number(invoice.amountGross ?? 0), true),
    issuedOn: calendarDay(String(invoice.issuedOn ?? today())),
    // The final invoice closes an advance already paid, so it asks for
    // nothing. Saying that in the message is what stops a second payment.
    settled: series === 'F',
  });

  const sent = await deliver({
    to,
    subject: message.subject,
    html: message.html,
    text: message.text,
    tag: `faktura-${series.toLowerCase()}`,
    attachments: [{ filename: file.filename, content: file.bytes }],
  });
  if (!sent.delivered) return { ok: false, how: 'email', reason: 'Imejl nije prošao.' };

  await payload.update({
    collection: 'invoices',
    id: invoice.id,
    data: { sentAt: new Date().toISOString(), sentHow: 'email', sentTo: to },
    overrideAccess: true,
  });
  return { ok: true, how: 'email', alreadySent: false, detail: to };
}

/**
 * Every invoice that still has to go out.
 *
 * The job behind it runs often and does nothing most of the time: an invoice
 * leaves this list the moment it is sent. A SEF invoice that was refused
 * stays, so that the admin list shows it and Veljko can retry or upload it
 * by hand.
 */
export async function deliverPending(
  payload: Payload,
  limit = 100,
): Promise<{ sent: number; waiting: number; failed: number }> {
  const found = await payload.find({
    collection: 'invoices',
    where: {
      and: [{ sentAt: { exists: false } }, { series: { in: ['A', 'F'] } }],
    },
    sort: 'number',
    limit,
    depth: 0,
    overrideAccess: true,
  });

  let sent = 0;
  let waiting = 0;
  let failed = 0;
  for (const row of found.docs as unknown as Row[]) {
    const outcome = await deliverInvoice(payload, row.id);
    if (outcome.ok) sent += 1;
    else if (outcome.reason.includes('SEF_API_KEY')) waiting += 1;
    else failed += 1;
  }
  return { sent, waiting, failed };
}
