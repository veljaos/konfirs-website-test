import { createHash } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import type { SiteKey } from '@/lib/site';

/**
 * The second analytics layer. Umami counts visits in aggregate and needs no
 * cookie; this records what a signed-in person who consented did.
 *
 * The rules, in code rather than in a policy document:
 *  - a person is recorded only with `eventTrackingConsent` on their account;
 *  - an anonymous visitor is never recorded as a person, only as a hashed
 *    visit id, and only for events that are safe in aggregate;
 *  - the hash is salted with the Payload secret, so it cannot be turned back
 *    into an address even by us.
 */

export type EventKind =
  | 'page_view'
  | 'calculator_used'
  | 'document_downloaded'
  | 'kb_opened'
  | 'form_submitted'
  | 'cta_clicked'
  | 'search'
  | 'login'
  | '2fa_enrolled'
  | '2fa_failed'
  | 'recovery_used'
  | 'password_changed';

/** Events that may be recorded for a visitor with no account. */
const AGGREGATE_SAFE: ReadonlySet<EventKind> = new Set([
  'page_view',
  'calculator_used',
  'form_submitted',
  'search',
  'cta_clicked',
]);

export const VISIT_COOKIE = 'konfirs_visit';

export interface TrackOptions {
  kind: EventKind;
  site: SiteKey;
  path?: string;
  meta?: Record<string, unknown>;
  /** Pass the user when it is already resolved, to save a lookup. */
  user?: { id: string | number; eventTrackingConsent?: boolean | null } | null;
}

function hashVisit(value: string): string {
  return createHash('sha256')
    .update(`${process.env.PAYLOAD_SECRET ?? 'konfirs'}:${value}`)
    .digest('hex')
    .slice(0, 32);
}

/**
 * Record one event. Never throws: an analytics write must not be able to
 * break the thing a visitor was actually doing.
 */
export async function track(options: TrackOptions): Promise<void> {
  try {
    const user = options.user ?? null;
    const consented = Boolean(user?.eventTrackingConsent);

    if (!consented && !AGGREGATE_SAFE.has(options.kind)) return;

    let sessionId: string | undefined;
    if (!consented) {
      const cookieStore = await cookies();
      const visit = cookieStore.get(VISIT_COOKIE)?.value;
      if (visit) sessionId = hashVisit(visit);
      else {
        const headerList = await headers();
        const agent = headerList.get('user-agent') ?? '';
        sessionId = hashVisit(`${agent}:${new Date().toISOString().slice(0, 10)}`);
      }
    }

    const payload = await payloadClient();
    await payload.create({
      collection: 'userEvents',
      data: {
        kind: options.kind,
        user: consented && user ? relationId(user.id) : null,
        sessionId: consented ? null : sessionId,
        site: options.site,
        path: options.path,
        meta: options.meta,
        at: new Date().toISOString(),
      },
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
  } catch (error) {
    console.warn('[events] not recorded:', error instanceof Error ? error.message : error);
  }
}
