import { payloadClient } from '@/lib/payload/client';
import { newsletterToken, tokensMatch } from './tokens';
import type { SiteKey } from '@/lib/site';

/**
 * Confirming and cancelling a newsletter subscription.
 *
 * A confirmed subscriber is a `users` row with `newsletter` set: that is where
 * the brief puts the list, and it means one address cannot end up on it twice.
 * An address that had no account when it signed up gets one here, dormant,
 * with a password nobody knows: it can be used to sign in only after a
 * password reset, which is the same door anybody else comes through.
 *
 * The pending token lives on the `users` row when there is one and on the
 * `leads` row when there is not, which is why both are looked at.
 */

export type ConfirmOutcome = 'confirmed' | 'already' | 'unknown';
export type CancelOutcome = 'unsubscribed' | 'unknown';

interface UserRow {
  id: string | number;
  email: string;
  newsletter?: boolean | null;
  newsletterToken?: string | null;
}

interface LeadRow {
  id: string | number;
  site?: SiteKey | null;
  name?: string | null;
  payload?: { newsletterToken?: unknown } | null;
}

async function userByEmail(email: string): Promise<UserRow | null> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    showHiddenFields: true,
  });
  return (found.docs[0] as UserRow | undefined) ?? null;
}

async function pendingLead(email: string, token: string): Promise<LeadRow | null> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'leads',
    where: { and: [{ email: { equals: email } }, { kind: { equals: 'newsletter' } }] },
    sort: '-createdAt',
    limit: 5,
    depth: 0,
    overrideAccess: true,
  });
  const rows = found.docs as LeadRow[];
  return (
    rows.find((row) => {
      const stored = row.payload?.newsletterToken;
      return typeof stored === 'string' && tokensMatch(token, stored);
    }) ?? null
  );
}

export async function confirmNewsletter(email: string, token: string): Promise<ConfirmOutcome> {
  if (!email || !token) return 'unknown';
  const payload = await payloadClient();
  const user = await userByEmail(email);

  if (user) {
    if (user.newsletter && !user.newsletterToken) return 'already';
    if (!tokensMatch(token, user.newsletterToken)) {
      // An address already on the list, asked to confirm again with a stale
      // link, is told the truth rather than an error: it is subscribed.
      return user.newsletter ? 'already' : 'unknown';
    }
    await payload.update({
      collection: 'users',
      id: user.id,
      data: { newsletter: true, newsletterConsentAt: new Date().toISOString() },
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    return 'confirmed';
  }

  const lead = await pendingLead(email, token);
  if (!lead) return 'unknown';

  await payload.create({
    collection: 'users',
    data: {
      name: lead.name ?? email.split('@')[0] ?? email,
      email,
      customerType: 'company',
      roles: ['member'],
      newsletter: true,
      newsletterConsentAt: new Date().toISOString(),
      // Kept, because this is also what signs the unsubscribe link.
      newsletterToken: token,
      // Nobody is given this: the account is reached through a password reset.
      password: newsletterToken(),
    },
    overrideAccess: true,
    context: { skipRevalidate: true },
  });

  return 'confirmed';
}

export async function cancelNewsletter(email: string, token: string): Promise<CancelOutcome> {
  if (!email || !token) return 'unknown';
  const payload = await payloadClient();
  const user = await userByEmail(email);
  if (!user || !tokensMatch(token, user.newsletterToken)) return 'unknown';

  await payload.update({
    collection: 'users',
    id: user.id,
    data: { newsletter: false, newsletterConsentAt: null },
    overrideAccess: true,
    context: { skipRevalidate: true },
  });
  return 'unsubscribed';
}
