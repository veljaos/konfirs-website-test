import { headers } from 'next/headers';
import { cache } from 'react';
import type { Opens, Role } from '@/lib/access';
import { payloadClient } from '@/lib/payload/client';
import { subscriptionsOf } from '@/lib/commerce/subscriptions';

/**
 * Who is asking. One function, cached per request, used by every page that
 * shows something to some people and not others.
 *
 * The viewer is deliberately a small shape rather than the whole user row:
 * `lib/access` takes exactly this, and a page that wants more should say so
 * by asking for it, not by inheriting a hundred fields it might print by
 * accident.
 */
export interface Viewer {
  id: number;
  email: string;
  name: string;
  /**
   * The company and its PIB, when the account has them. They are here for
   * one reason: a buyer should not retype what they already told us when
   * they made the account, and a checkout that asks again is a checkout
   * people abandon.
   */
  company: string | null;
  pib: string | null;
  /** Konfirs keeps this account's books: the prices for clients are theirs. */
  client: boolean;
  roles: Role[];
  sites: string[];
  eventTrackingConsent: boolean;
  /** Whether "Sledeći rok" stands on the account overview. Default: it does. */
  showDeadlines: boolean;
  /** Which filing profile those deadlines are read for, when one is chosen. */
  deadlineProfile: string | null;
  /** Empty until enrolment is finished; a half-enrolled account is not a viewer. */
  totpEnrolledAt: string | null;
  subscriptions: {
    status: 'pending' | 'active' | 'expired' | 'cancelled';
    validFrom?: string | null;
    validUntil?: string | null;
    opens?: readonly Opens[];
    /** Which trainings it opens; empty where it opens all of them. */
    trainings?: readonly number[];
  }[];
}

export const currentViewer = cache(async (): Promise<Viewer | null> => {
  const payload = await payloadClient();
  const headerList = await headers();

  let user: Record<string, unknown> | null = null;
  try {
    const result = await payload.auth({ headers: headerList });
    user = (result.user as Record<string, unknown> | null) ?? null;
  } catch {
    // An expired or malformed token is not an error for a public page: it is
    // simply nobody.
    return null;
  }
  if (!user) return null;

  const id = Number(user.id);
  if (!Number.isFinite(id)) return null;

  const subscriptions = await subscriptionsOf(id, {
    client: user.konfirsClient === true,
    clientUntil: typeof user.clientUntil === 'string' ? user.clientUntil : null,
  }).catch(() => []);

  return {
    id,
    email: String(user.email ?? ''),
    name: String(user.name ?? ''),
    company: typeof user.company === 'string' && user.company ? user.company : null,
    pib: typeof user.pib === 'string' && user.pib ? user.pib : null,
    client: user.konfirsClient === true,
    roles: (Array.isArray(user.roles) ? user.roles : ['member']) as Role[],
    sites: Array.isArray(user.sites) ? (user.sites as string[]) : [],
    eventTrackingConsent: Boolean(user.eventTrackingConsent),
    // Absent on an account made before the field existed, and the field is
    // on by default, so absent means on.
    showDeadlines: user.showDeadlines !== false,
    deadlineProfile:
      typeof user.deadlineProfile === 'string' && user.deadlineProfile
        ? user.deadlineProfile
        : null,
    totpEnrolledAt: typeof user.totpEnrolledAt === 'string' ? user.totpEnrolledAt : null,
    subscriptions,
  };
});
