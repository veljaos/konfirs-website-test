'use server';

import { z } from 'zod';
import { academySettings } from '@/lib/academy/settings';
import { currentViewer } from '@/lib/auth/viewer';
import { billingDetails } from '@/lib/commerce/billing';
import { withdrawalReceivedEmail } from '@/lib/email/templates';
import { deliver } from '@/lib/email/transport';
import { checkForAutomation, HONEYPOT_FIELD, STARTED_AT_FIELD } from '@/lib/forms/anti-spam';
import { formatDateTime, formatDay } from '@/lib/i18n/format';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { today } from '@/lib/time/day';
import { fillText, rightOf, wordsFor } from './purchase';
import { withdrawalSettings } from './settings';
import type { WithdrawalState } from './state';

type Row = Record<string, unknown>;

const schema = z.object({
  number: z.string().trim().min(3).max(60),
  name: z.string().trim().min(2).max(200),
  email: z.string().trim().toLowerCase().email(),
  address: z.string().trim().max(300).optional(),
  reason: z.string().trim().max(2000).optional(),
});

/**
 * "Odustajem", sent from the site.
 *
 * Whoever sends it hears back at once, whatever they typed: the statement is
 * valid the moment it is sent, and a number that matches nothing is ours to
 * sort out. Whether it matched is not said, because that would tell a
 * stranger whose order it is.
 */
export async function submitWithdrawal(
  _previous: WithdrawalState,
  formData: FormData,
): Promise<WithdrawalState> {
  const automation = checkForAutomation({
    honeypot: formData.get(HONEYPOT_FIELD)?.toString(),
    startedAt: formData.get(STARTED_AT_FIELD)?.toString(),
  });
  const now = new Date();
  if (automation.looksAutomated) return { status: 'success', at: formatDateTime(now) };

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? 'form');
      errors[field] ??= field === 'email' ? 'emailInvalid' : 'fieldInvalid';
    }
    return { status: 'error', errors, message: 'checkTheForm' };
  }
  const said = parsed.data;

  const payload = await payloadClient();
  const viewer = await currentViewer();
  const { docs } = await payload.find({
    collection: 'orders',
    where: { proformaNumber: { equals: said.number.toUpperCase() } },
    depth: 1,
    limit: 1,
    overrideAccess: true,
  });
  const found = docs[0] as unknown as Row | undefined;
  const owner = found?.user as { id?: number; email?: string } | undefined;
  const mine =
    found !== undefined &&
    (owner?.id === viewer?.id || owner?.email?.toLowerCase() === said.email) &&
    rightOf(found).applies;
  const order = mine ? found : undefined;

  if (order) {
    const before = await payload.count({
      collection: 'withdrawals',
      where: { order: { equals: order.id } },
      overrideAccess: true,
    });
    if (before.totalDocs) return { status: 'error', message: 'alreadyReceived' };
  }

  const settings = await withdrawalSettings('sr');
  const words = wordsFor({
    billing: await billingDetails(),
    sellerEmail: (await academySettings()).senderEmail,
    settings,
    order,
    buyerEmail: said.email,
  });
  const what = (order?.line as { title?: string } | undefined)?.title;
  const statement = [
    `Ovim obaveštavam da odustajem od ugovora o prodaji sledeće usluge: ${what ?? `po predračunu ${said.number}`}.`,
    ...(order ? [`Datum zaključenja ugovora: ${words.datum}`] : []),
    `Predračun: ${said.number}`,
    ...(said.reason ? [`Razlozi za odustanak: ${said.reason}`] : []),
    `Ime i prezime potrošača: ${said.name}`,
    ...(said.address ? [`Adresa potrošača: ${said.address}`] : []),
    `Datum: ${formatDay(today(now))}`,
  ].join('\n');

  await payload.create({
    collection: 'withdrawals',
    data: {
      ...said,
      number: said.number.toUpperCase(),
      how: 'site',
      statedAt: now.toISOString(),
      statement,
      order: order ? relationId(order.id) : undefined,
    } as never,
    overrideAccess: true,
  });

  const at = formatDateTime(now);
  const message = withdrawalReceivedEmail({
    receipt: fillText(settings.receipt, words) || 'Primili smo Vašu izjavu o odustanku.',
    statement,
    at,
  });
  await deliver({ to: said.email, ...message, tag: 'odustanak' });
  await deliver({
    to: words.prodavac_imejl,
    replyTo: said.email,
    subject: `Odustanak: ${said.number}`,
    html: message.html,
    text: message.text,
    tag: 'odustanak-kancelariji',
  });

  return { status: 'success', at };
}
