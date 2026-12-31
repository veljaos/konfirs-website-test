import type { Payload } from 'payload';
import { boughtOf } from '@/lib/commerce/bought';
import { payloadClient } from '@/lib/payload/client';
import { deliver } from '@/lib/email/transport';
import { paymentReceivedEmail } from '@/lib/email/templates';
import { refId } from '@/lib/payload/ids';
import { formatRsd, toPara } from './money';
import { isValidReference } from './model97';
import { invoicePdf } from './file';
import { issueAdvance } from './issue';
import { isRegisteredInSef } from './sef';
import { deliverInvoice } from './deliver';
import { sefConnection } from '@/lib/connections/store';
import { academySettings } from '../settings';
import { calendarDay, today } from '@/lib/time/day';
import { formatDate } from '@/lib/i18n/format';
import { opensLine } from '@/lib/commerce/withdrawal/open';

/**
 * Matching a payment to the pro forma it was meant for.
 *
 * The reference decides it: model 97 carries check digits, so a reference
 * that reads at all is almost certainly the one that was printed. Where
 * there is none, the amount and the payer's PIB have to agree, and if they
 * do not the payment waits for a person. Nothing is matched by name.
 *
 * A full match does everything step 5 of the specification asks for: the
 * order is paid, the seats are made, the advance invoice is issued unless
 * the buyer is in SEF, and one e-mail goes out.
 */

type Row = Record<string, unknown> & { id: number | string };

export type MatchOutcome =
  | { ok: true; orderId: number | string; by: 'reference' | 'amount-and-pib'; invoice?: string }
  | { ok: false; reason: 'no-match' | 'already-paid' | 'partial' | 'excess'; detail?: string };

/** The order a reference points at. */
async function orderByReference(payload: Payload, reference: string): Promise<Row | null> {
  const clean = reference.replace(/\D/g, '');
  if (!clean || !isValidReference(clean)) return null;

  const found = await payload.find({
    collection: 'invoices',
    where: { and: [{ series: { equals: 'P' } }, { reference: { equals: clean } }] },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const invoice = found.docs[0] as Row | undefined;
  if (invoice) {
    const orderId = refId(invoice.order);
    if (orderId) {
      return (await payload
        .findByID({ collection: 'orders', id: orderId, depth: 0, overrideAccess: true })
        .catch(() => null)) as unknown as Row | null;
    }
  }

  // An order whose pro forma was never drawn still carries the reference.
  const orders = await payload.find({
    collection: 'orders',
    where: { paymentReference: { equals: clean } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  return (orders.docs[0] as Row | undefined) ?? null;
}

/** The order whose amount and PIB both agree, when there is exactly one. */
async function orderByAmountAndPib(
  payload: Payload,
  amountPara: number,
  pib: string | null,
): Promise<Row | null> {
  if (!pib) return null;
  const found = await payload.find({
    collection: 'orders',
    where: {
      and: [
        { status: { equals: 'issued' } },
        { amount: { equals: amountPara / 100 } },
        { 'buyer.pib': { equals: pib } },
      ],
    },
    limit: 2,
    depth: 0,
    overrideAccess: true,
  });
  // Two orders that look the same is not a match: a person decides.
  return found.docs.length === 1 ? (found.docs[0] as unknown as Row) : null;
}

export async function matchPayment(paymentId: number): Promise<MatchOutcome> {
  const payload = await payloadClient();
  const payment = (await payload.findByID({
    collection: 'payments',
    id: paymentId,
    depth: 0,
    overrideAccess: true,
  })) as unknown as Row;

  const amountPara = toPara(Number(payment.amount ?? 0));
  const reference = String(payment.reference ?? '');

  let order = await orderByReference(payload, reference);
  let by: 'reference' | 'amount-and-pib' = 'reference';
  if (!order) {
    order = await orderByAmountAndPib(payload, amountPara, (payment.payerPib as string) ?? null);
    by = 'amount-and-pib';
  }
  if (!order) return { ok: false, reason: 'no-match' };

  if (order.status === 'paid') {
    await payload.update({
      collection: 'payments',
      id: paymentId,
      data: { status: 'matched', order: Number(order.id), matchedBy: by },
      overrideAccess: true,
    });
    return { ok: false, reason: 'already-paid' };
  }

  // Both in para. The order's amount is written in dinars, like the payment's.
  const owed = toPara(Number(order.amount ?? 0));
  if (amountPara < owed)
    return { ok: false, reason: 'partial', detail: formatRsd(amountPara, true) };
  if (amountPara > owed)
    return { ok: false, reason: 'excess', detail: formatRsd(amountPara, true) };

  const paidDay = calendarDay(String(payment.receivedOn ?? today()));

  await payload.update({
    collection: 'payments',
    id: paymentId,
    data: { status: 'matched', order: Number(order.id), matchedBy: by },
    overrideAccess: true,
  });

  // Marking the order paid is what creates the seats: that hook already
  // exists and is the one place seats are made.
  await payload.update({
    collection: 'orders',
    id: order.id,
    data: { status: 'paid', paidAt: new Date().toISOString() },
    overrideAccess: true,
  });

  const outcome = await settle(payload, order, {
    amountPara,
    paidDay,
    statementNumber: (payment.statementNumber as string) ?? null,
  });

  return {
    ok: true,
    orderId: order.id,
    by,
    ...(outcome.invoice ? { invoice: outcome.invoice } : {}),
  };
}

/**
 * Everything that follows a payment: the invoice, and the one e-mail.
 *
 * Who gets an invoice at all is decided by the PIB. A buyer without one is a
 * natural person, and a natural person gets a fiscal receipt, never an
 * avansna or a konačna faktura; issuing both would record the same turnover
 * twice, and it would spend a number out of a series that has to be gapless.
 * So for them the series does not move and the e-mail carries the fiscal
 * sentence from the admin.
 *
 * Of the buyers who do have a PIB, one registered in SEF gets neither a PDF
 * nor an attachment: their invoice belongs in SEF, and the e-mail says so.
 * Where SEF cannot be asked, the invoice is still drawn and the admin shows
 * that SEF was not consulted.
 */
export async function settle(
  payload: Payload,
  order: Row,
  options: { amountPara: number; paidDay: string; statementNumber?: string | null },
): Promise<{ invoice?: string }> {
  const settings = await academySettings();
  const buyer = (order.buyer ?? {}) as Record<string, string | null>;
  const pib = (buyer.pib ?? '').trim() || null;
  const b2b = pib !== null;
  const sef = b2b
    ? await isRegisteredInSef(pib, await sefConnection(payload))
    : { registered: null, checkedAt: '' };

  let invoiceNumber: string | undefined;
  let invoiceFile: { filename: string; bytes: Buffer } | null = null;
  let invoiceLine = settings.fiscalLine;

  if (b2b) {
    // Both branches issue the invoice. Where it goes differs: a buyer in SEF
    // receives it there and no PDF travels with this message, a buyer who is
    // not receives it attached. What does not differ is that the invoice
    // exists and carries its number, because an advance payment from a
    // company has to be invoiced either way. Before this, a buyer in SEF got
    // no invoice at all.
    const issued = await issueAdvance({
      orderId: order.id,
      receivedPara: options.amountPara,
      paidDay: options.paidDay,
      statementNumber: options.statementNumber ?? null,
      sefRequired: sef.registered === true,
    });

    if (sef.registered === true) {
      invoiceLine = issued.ok
        ? `Avansnu fakturu ${issued.number} šaljemo kroz sistem elektronskih faktura (SEF).`
        : 'Avansnu fakturu ćete primiti kroz sistem elektronskih faktura (SEF).';
      if (issued.ok) {
        invoiceNumber = issued.number;
        // Sent where it belongs, not attached here.
        await deliverInvoice(payload, issued.id).catch(() => null);
      }
    } else if (issued.ok) {
      invoiceNumber = issued.number;
      invoiceFile = await invoicePdf(payload, issued.id);
      invoiceLine = invoiceFile
        ? `U prilogu Vam šaljemo avansnu fakturu ${issued.number}.`
        : `Avansna faktura ${issued.number} je izdata; šaljemo je odmah.`;
      if (invoiceFile) {
        // The attachment on this message is how it reaches the buyer, so the
        // row records that it went out and the nightly job leaves it alone.
        await payload
          .update({
            collection: 'invoices',
            id: issued.id,
            data: {
              sentAt: new Date().toISOString(),
              sentHow: 'email',
              sentTo: String(
                (
                  await payload
                    .findByID({
                      collection: 'users',
                      id: refId(order.user),
                      depth: 0,
                      overrideAccess: true,
                    })
                    .catch(() => null)
                )?.email ?? '',
              ),
            },
            overrideAccess: true,
          })
          .catch(() => null);
      }
    } else {
      invoiceLine = 'Avansnu fakturu šaljemo odmah po izdavanju.';
    }
  }

  const user = (await payload
    .findByID({ collection: 'users', id: refId(order.user), depth: 0, overrideAccess: true })
    .catch(() => null)) as unknown as Row | null;
  const { title, course, kind } = await boughtOf(payload, order);

  const email = String(user?.email ?? '');
  if (email) {
    const message = paymentReceivedEmail({
      title,
      subscription: kind === 'subscription',
      amount: formatRsd(options.amountPara, true),
      when: typeof course?.startsOn === 'string' ? formatDate(course.startsOn) : '',
      opens: opensLine(order),
      place: settings.place,
      attendees: [String(user?.name ?? email)],
      proformaNumber: typeof order.proformaNumber === 'string' ? order.proformaNumber : null,
      invoiceLine,
    });
    await deliver({
      to: email,
      ...message,
      tag: 'uplata',
      attachments: invoiceFile
        ? [{ filename: invoiceFile.filename, content: invoiceFile.bytes }]
        : undefined,
    }).catch(() => undefined);
  }

  return invoiceNumber ? { invoice: invoiceNumber } : {};
}
