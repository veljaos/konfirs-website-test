'use server';

import { z } from 'zod';
import { academySettings } from '@/lib/academy/settings';
import { currentViewer } from '@/lib/auth/viewer';
import { complaintReceivedEmail } from '@/lib/email/templates';
import { deliver } from '@/lib/email/transport';
import { checkForAutomation, HONEYPOT_FIELD, STARTED_AT_FIELD } from '@/lib/forms/anti-spam';
import { formatDateTime, formatDay } from '@/lib/i18n/format';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { DEMANDS, type ComplaintState, type Demand } from './state';
import { complaintTerms } from './terms';

const schema = z.object({
  name: z.string().trim().min(2).max(200),
  email: z.string().trim().toLowerCase().email(),
  number: z.string().trim().max(60).optional(),
  what: z.string().trim().min(2).max(300),
  description: z.string().trim().min(5).max(5000),
  demand: z.enum(Object.keys(DEMANDS) as [Demand, ...Demand[]]),
});

/**
 * A complaint from the site. The confirmation with its number goes at once,
 * because the law wants it without delay and counts every period from here.
 */
export async function submitComplaint(
  _previous: ComplaintState,
  formData: FormData,
): Promise<ComplaintState> {
  const automation = checkForAutomation({
    honeypot: formData.get(HONEYPOT_FIELD)?.toString(),
    startedAt: formData.get(STARTED_AT_FIELD)?.toString(),
  });
  if (automation.looksAutomated) return { status: 'success' };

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
  const now = new Date();

  // Only their own purchase is joined to it. A number that is somebody
  // else's stays as they typed it, and a person looks.
  const { docs } = said.number
    ? await payload.find({
        collection: 'orders',
        where: { proformaNumber: { equals: said.number.toUpperCase() } },
        limit: 1,
        depth: 1,
        overrideAccess: true,
      })
    : { docs: [] };
  const order = docs[0] as unknown as { id: number; user?: unknown } | undefined;
  const owner = order?.user as { id?: number; email?: string } | undefined;
  const theirs =
    owner !== undefined && (owner.id === viewer?.id || owner.email?.toLowerCase() === said.email);

  const created = (await payload.create({
    collection: 'complaints',
    data: {
      name: said.name,
      email: said.email,
      orderNumber: said.number?.toUpperCase(),
      ...(theirs && order ? { order: order.id } : {}),
      ...(viewer ? { user: viewer.id } : {}),
      what: said.what,
      description: said.description,
      demand: said.demand,
      how: 'site',
      receivedAt: now.toISOString(),
    } as never,
    overrideAccess: true,
  })) as unknown as { id: number; number: string };

  const terms = complaintTerms({ receivedAt: now });
  const message = complaintReceivedEmail({
    number: created.number,
    at: formatDateTime(now),
    answerBy: formatDay(terms.answerBy),
    solveBy: formatDay(terms.solveBy),
    said: [
      `Na šta se odnosi: ${said.what}`,
      ...(said.number ? [`Broj predračuna: ${said.number}`] : []),
      `Opis: ${said.description}`,
      `Zahtev: ${DEMANDS[said.demand]}`,
    ].join('\n'),
  });
  const { senderEmail } = await academySettings();
  const sent = await deliver({ to: said.email, ...message, tag: 'reklamacija' });
  if (sent.delivered) {
    await payload.update({
      collection: 'complaints',
      id: relationId(created.id) ?? 0,
      data: { confirmedAt: new Date().toISOString() },
      overrideAccess: true,
    });
  }
  await deliver({
    to: senderEmail,
    replyTo: said.email,
    subject: `Reklamacija ${created.number}`,
    html: message.html,
    text: message.text,
    tag: 'reklamacija-kancelariji',
  });
  return { status: 'success', number: created.number };
}
