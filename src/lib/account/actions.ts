'use server';

import { acceptedNow } from '@/lib/legal/store';
import { revalidatePath } from 'next/cache';
import { currentViewer } from '@/lib/auth/viewer';
import { isDeadlineProfile } from '@/lib/deadlines';
import { deliver, officeAddress } from '@/lib/email/transport';
import { payloadClient } from '@/lib/payload/client';
import type { AccountState } from './state';

/**
 * The two switches a reader owns, and the one request only they can make.
 *
 * Switching event tracking off deletes what was recorded, rather than only
 * stopping the recording. The account page promises exactly that, and a
 * promise about somebody's data is kept in code or not at all.
 */
export async function setConsents(_prev: AccountState, formData: FormData): Promise<AccountState> {
  const viewer = await currentViewer();
  if (!viewer) return { status: 'error', message: 'signInFirst' };

  const newsletter = formData.get('newsletter') === 'on';
  const tracking = formData.get('eventTrackingConsent') === 'on';
  // Not a consent, but the same form: what the account overview shows is a
  // preference, and a second form with one checkbox and its own button is a
  // second thing to find.
  const deadlines = formData.get('showDeadlines') === 'on';
  const profile = String(formData.get('deadlineProfile') ?? '');
  const payload = await payloadClient();
  const now = new Date().toISOString();
  const before = (await payload.findByID({
    collection: 'users',
    id: viewer.id,
    depth: 0,
    overrideAccess: true,
  })) as { newsletter?: boolean; eventTrackingConsent?: boolean; acceptedTexts?: unknown[] };
  // A consent given now is given under the policy in force now.
  const given = (newsletter && !before.newsletter) || (tracking && !before.eventTrackingConsent);

  await payload.update({
    collection: 'users',
    id: String(viewer.id),
    data: {
      newsletter,
      showDeadlines: deadlines,
      deadlineProfile: isDeadlineProfile(profile) ? profile : null,
      eventTrackingConsent: tracking,
      eventTrackingConsentAt: tracking ? now : null,
      ...(newsletter ? { newsletterConsentAt: now } : {}),
      ...(given
        ? {
            acceptedTexts: [
              ...(before.acceptedTexts ?? []),
              ...(await acceptedNow(payload, ['obrada-podataka-o-licnosti'])),
            ],
          }
        : {}),
    } as never,
    overrideAccess: true,
  });

  if (!tracking) {
    await payload.delete({
      collection: 'userEvents',
      where: { user: { equals: viewer.id } },
      overrideAccess: true,
    });
  }

  revalidatePath('/nalog/podaci');
  revalidatePath('/nalog/dokumenti');
  revalidatePath('/nalog');
  return { status: 'success', message: tracking ? 'consentsSaved' : 'consentsSavedAndCleared' };
}

/**
 * Ask for the account to be deleted.
 *
 * It is a request rather than a button that empties a table, because an
 * order and an invoice have to be kept for as long as the law says and
 * deciding which rows those are is not something to do in a click handler.
 * The request is recorded on the account and sent to the office in writing.
 */
export async function requestDeletion(
  _prev: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const viewer = await currentViewer();
  if (!viewer) return { status: 'error', message: 'signInFirst' };
  if (formData.get('confirm') !== 'on') return { status: 'error', message: 'confirmFirst' };

  const payload = await payloadClient();
  const at = new Date().toISOString();

  await payload.update({
    collection: 'users',
    id: String(viewer.id),
    data: { deletionRequestedAt: at } as never,
    overrideAccess: true,
  });

  const subject = `Zahtev za brisanje naloga: ${viewer.email}`;
  const lines = [
    'Korisnik je zatražio brisanje naloga.',
    `Nalog: ${viewer.email}`,
    `Zatraženo: ${at}`,
    'Obaveze koje zakon traži da se čuvaju (predračuni, računi) ostaju; ostalo se briše.',
  ];
  await deliver({
    to: officeAddress(),
    subject,
    text: lines.join('\n'),
    html: lines.map((line) => `<p>${line}</p>`).join('\n'),
  });

  revalidatePath('/nalog/podaci');
  return { status: 'success', message: 'deletionRequested' };
}
