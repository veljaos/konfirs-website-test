'use server';

import { randomBytes } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { subscriptionIsCurrent } from '@/lib/access';
import { parseInvitations } from '@/lib/academy/seats';
import type { AcademyState } from '@/lib/academy/state';
import { currentViewer } from '@/lib/auth/viewer';
import { deliver } from '@/lib/email/transport';
import { planSeatInviteEmail } from '@/lib/email/templates';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { requestContext } from '@/lib/request-context';
import { siteOrigin } from '@/lib/site';

/**
 * The people in a subscription: who pays invites them, and can take them out.
 *
 * It works as the places of a training do, with one difference. A place in a
 * training is used up by whoever took it; access to a knowledge base is not,
 * so somebody who left the company can be replaced.
 */
type Row = Record<string, unknown>;

/** The subscription, only if it is this person's and runs today. */
async function mine(id: number, userId: number): Promise<Row | null> {
  const payload = await payloadClient();
  const row = (await payload
    .findByID({ collection: 'subscriptions', id, depth: 1, overrideAccess: true })
    .catch(() => null)) as unknown as Row | null;
  if (!row || relationId(row.user) !== userId) return null;
  return subscriptionIsCurrent(row as never, new Date()) ? row : null;
}

export async function inviteToPlan(_prev: AcademyState, formData: FormData): Promise<AcademyState> {
  const viewer = await currentViewer();
  if (!viewer) return { status: 'error', message: 'signInFirst' };
  const parsed = z
    .object({ subscription: z.coerce.number().int().positive(), emails: z.string().max(20_000) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: 'error', message: 'checkTheForm' };

  const row = await mine(parsed.data.subscription, viewer.id);
  if (!row) return { status: 'error', message: 'noFreePlace' };
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'planSeats',
    where: { and: [{ subscription: { equals: row.id } }, { status: { not_equals: 'revoked' } }] },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  const taken = [viewer.email, ...docs.map((one) => String((one as unknown as Row).email))];
  // The one who pays is the first of the people it is for.
  const free = Math.max(0, Number(row.places ?? 1) - 1 - docs.length);
  const plan = parseInvitations(parsed.data.emails, { freeSeats: free, taken });
  if (!plan.invite.length) {
    return { status: 'error', message: free ? 'noAddressesToInvite' : 'noFreePlace' };
  }

  const { site } = await requestContext();
  const title = String((row.plan as Row | null)?.name ?? '');
  for (const email of plan.invite) {
    const token = randomBytes(24).toString('base64url');
    await payload.create({
      collection: 'planSeats',
      data: {
        subscription: row.id as number,
        email,
        status: 'invited',
        token,
        invitedAt: new Date().toISOString(),
      },
      overrideAccess: true,
    });
    const message = planSeatInviteEmail({
      title,
      buyer: viewer.company ?? viewer.name,
      url: `${siteOrigin(site)}/nalog/pristup/${token}`,
    });
    await deliver({ to: email, ...message, tag: 'pristup' });
  }

  revalidatePath('/nalog/pretplata');
  return {
    status: 'success',
    data: {
      invited: plan.invite,
      duplicates: plan.duplicates,
      invalid: plan.invalid,
      overflow: plan.overflow,
    },
  };
}

export async function removeFromPlan(id: number): Promise<{ ok: boolean }> {
  const viewer = await currentViewer();
  if (!viewer || !Number.isInteger(id)) return { ok: false };
  const payload = await payloadClient();
  const seat = (await payload
    .findByID({ collection: 'planSeats', id, depth: 0, overrideAccess: true })
    .catch(() => null)) as unknown as Row | null;
  const subscription = seat ? await mine(relationId(seat.subscription) ?? 0, viewer.id) : null;
  if (!seat || !subscription) return { ok: false };
  await payload.update({
    collection: 'planSeats',
    id,
    data: { status: 'revoked', token: null },
    overrideAccess: true,
  });
  revalidatePath('/nalog/pretplata');
  return { ok: true };
}

export async function acceptPlanPlace(
  _prev: AcademyState,
  formData: FormData,
): Promise<AcademyState> {
  const viewer = await currentViewer();
  if (!viewer) return { status: 'error', message: 'signInFirst' };
  const token = String(formData.get('token') ?? '');
  if (token.length < 20) return { status: 'error', message: 'accessGone' };
  const payload = await payloadClient();
  const { docs } = await payload.update({
    collection: 'planSeats',
    where: { and: [{ token: { equals: token } }, { status: { equals: 'invited' } }] },
    data: {
      status: 'accepted',
      user: viewer.id,
      acceptedAt: new Date().toISOString(),
      token: null,
    },
    overrideAccess: true,
  });
  if (!docs.length) return { status: 'error', message: 'accessGone' };
  revalidatePath('/nalog');
  return { status: 'success' };
}
