import { payloadClient } from '@/lib/payload/client';
import { deliver } from '@/lib/email/transport';
import { proformaEmail } from '@/lib/email/templates';
import { formatDate, formatMoney } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { siteOrigin, type SiteKey } from '@/lib/site';
import { invoicePdf } from './file';
import { issueProforma } from './issue';

/**
 * Draw an order's predračun and send it.
 *
 * One number, allocated once, at the moment the order is placed. Before this,
 * the order carried a `PF-` number of its own and the PDF carried a `KA-P`
 * number allocated the first time somebody opened it, so one predračun had
 * two numbers and two references, and the gapless series followed downloads
 * instead of orders. Now the series is allocated here, with the order, and
 * everything downstream reads it off the order.
 *
 * The PDF travels with the message. A buyer forwards a predračun to whoever
 * pays it, and that person has no account here, so a link that asks them to
 * sign in is no use to them.
 *
 * It returns the number so the caller can show it. When the engine is not
 * reachable, the order keeps its place and the number is empty: the page and
 * the download route both draw it later, onto the number already taken.
 */
export async function issueAndSendProforma(options: {
  orderId: number | string;
  to: string;
  site: SiteKey;
  locale: Locale;
  kind: 'course' | 'subscription' | 'bundle';
  planName: string;
  amountGross: number;
  validUntil: string;
}): Promise<{ number: string; sent: boolean }> {
  const issued = await issueProforma(options.orderId);
  if (!issued.ok) {
    console.warn(`[predračun] not drawn for order ${String(options.orderId)}: ${issued.reason}`);
    return { number: '', sent: false };
  }

  const payload = await payloadClient();
  const order = (await payload
    .findByID({ collection: 'orders', id: options.orderId, depth: 0, overrideAccess: true })
    .catch(() => null)) as { paymentReference?: unknown } | null;
  const reference = typeof order?.paymentReference === 'string' ? order.paymentReference : null;

  const file = await invoicePdf(payload, issued.id);
  const message = proformaEmail({
    number: issued.number,
    planName: options.planName,
    amount: formatMoney(options.amountGross, options.locale),
    validUntil: formatDate(options.validUntil, options.locale),
    url: `${siteOrigin(options.site)}/nalog/predracun/${issued.number}`,
    payable: Boolean(reference),
    reference: reference ? `97 ${reference}` : null,
    kind: options.kind,
    attached: Boolean(file),
  });

  const sent = await deliver({
    to: options.to,
    subject: message.subject,
    html: message.html,
    text: message.text,
    tag: 'predracun',
    attachments: file ? [{ filename: file.filename, content: file.bytes }] : undefined,
  });

  return { number: issued.number, sent: sent.delivered };
}
