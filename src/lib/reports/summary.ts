import type { Payload, Where } from 'payload';
import { aprSnapshot } from '@/lib/apr/companies';
import { LEAD_KINDS, LEAD_STATUSES } from '@/lib/forms/kinds';
import { nbsStatus } from '@/lib/nbs/store';
import { SITE_KEYS, type SiteKey } from '@/lib/site';
import { SOURCES } from '@/lib/search/documents';

/**
 * The numbers Veljko actually needs on a Monday.
 *
 * Every figure here is a count of rows this site wrote itself: enquiries,
 * orders, subscriptions, consents, and how much of the content is still
 * seeded placeholder text. Visits are not here — Umami counts those, and
 * mixing an aggregate visit count with a row count in one table invites
 * reading one as the other.
 *
 * It is one function returning plain data so the admin view can render it
 * and a test can check the arithmetic without a database. Each figure is a
 * `count` query: thirty cheap counts beat one clever query nobody can read,
 * and nothing here runs on a reader's request.
 */

export interface Tally {
  key: string;
  count: number;
}

export interface ContentTally {
  collection: string;
  /** Published rows with no placeholder note: content a reader can trust. */
  ready: number;
  /** Published rows still carrying a note saying what is missing. */
  placeholder: number;
}

/**
 * The two things the platform imports from elsewhere, and how old each one
 * is. A page that reads them cannot say when they were last refreshed, so
 * this is where to look when a figure or a lookup is behind.
 */
export interface ExternalData {
  apr: { rows: number; snapshot: string } | null;
  rates: { lists: number; latest: string } | null;
}

export interface ReportSummary {
  generatedAt: string;
  /** The window the "recent" figures cover. */
  days: number;
  leads: {
    total: number;
    recent: number;
    open: number;
    byStatus: Tally[];
    byKind: Tally[];
    bySite: Tally[];
  };
  orders: {
    total: number;
    issued: number;
    paid: number;
    cancelled: number;
    unpaidValue: number;
    paidValue: number;
  };
  subscriptions: { active: number; pending: number; expired: number; cancelled: number };
  people: { accounts: number; newsletter: number; trackingConsent: number; secondFactor: number };
  content: ContentTally[];
  external: ExternalData;
  /** True when nothing has been written yet, so the view can say so. */
  empty: boolean;
}

function since(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

/**
 * One count. A query Payload refuses — a field renamed out from under this
 * file — is logged rather than swallowed: a report that quietly prints zero
 * is worse than one that prints zero and says why in the server log.
 */
async function count(payload: Payload, collection: string, where?: Where): Promise<number> {
  try {
    const answer = await payload.count({
      collection: collection as never,
      ...(where ? { where } : {}),
      overrideAccess: true,
    });
    return answer.totalDocs;
  } catch (error) {
    payload.logger.error({ err: error, msg: `Report count failed: ${collection}` });
    return 0;
  }
}

/** The sum of one number field over the rows a query matches. */
async function total(
  payload: Payload,
  collection: string,
  field: string,
  where?: Where,
): Promise<number> {
  const found = await payload
    .find({
      collection: collection as never,
      ...(where ? { where } : {}),
      limit: 5000,
      depth: 0,
      pagination: false,
      overrideAccess: true,
      select: { [field]: true } as never,
    })
    .catch(() => null);
  if (!found) return 0;

  return found.docs.reduce((sum: number, row) => {
    const value = (row as Record<string, unknown>)[field];
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);
}

export async function reportSummary(
  payload: Payload,
  options: { days?: number } = {},
): Promise<ReportSummary> {
  const days = options.days ?? 30;
  const from = since(days);
  const recent: Where = { createdAt: { greater_than: from } };

  const [leadsTotal, leadsRecent] = await Promise.all([
    count(payload, 'leads'),
    count(payload, 'leads', recent),
  ]);

  const byStatus: Tally[] = [];
  for (const status of LEAD_STATUSES) {
    byStatus.push({
      key: status,
      count: await count(payload, 'leads', { status: { equals: status } }),
    });
  }

  const byKind: Tally[] = [];
  for (const kind of LEAD_KINDS) {
    const rows = await count(payload, 'leads', { kind: { equals: kind } });
    if (rows > 0) byKind.push({ key: kind, count: rows });
  }

  const bySite: Tally[] = [];
  for (const site of SITE_KEYS as readonly SiteKey[]) {
    const rows = await count(payload, 'leads', { site: { equals: site } });
    if (rows > 0) bySite.push({ key: site, count: rows });
  }

  const [ordersTotal, issued, paid, cancelled, unpaidValue, paidValue] = await Promise.all([
    count(payload, 'orders'),
    count(payload, 'orders', { status: { equals: 'issued' } }),
    count(payload, 'orders', { status: { equals: 'paid' } }),
    count(payload, 'orders', { status: { equals: 'cancelled' } }),
    total(payload, 'orders', 'amount', { status: { equals: 'issued' } }),
    total(payload, 'orders', 'amount', { status: { equals: 'paid' } }),
  ]);

  const [active, pending, expired, subsCancelled] = await Promise.all([
    count(payload, 'subscriptions', { status: { equals: 'active' } }),
    count(payload, 'subscriptions', { status: { equals: 'pending' } }),
    count(payload, 'subscriptions', { status: { equals: 'expired' } }),
    count(payload, 'subscriptions', { status: { equals: 'cancelled' } }),
  ]);

  const [accounts, newsletter, trackingConsent, secondFactor] = await Promise.all([
    count(payload, 'users'),
    count(payload, 'users', { newsletter: { equals: true } }),
    count(payload, 'users', { eventTrackingConsent: { equals: true } }),
    count(payload, 'users', { totpEnrolledAt: { exists: true } }),
  ]);

  const [apr, rates] = await Promise.all([aprSnapshot(payload), nbsStatus(payload)]);

  const content: ContentTally[] = [];
  for (const source of SOURCES) {
    // Only published rows are counted, and the two columns add up to that
    // total: a draft is not content anybody can read, and a published row
    // with a note on it is not content anybody should read.
    const live: Where[] = source.drafts ? [{ _status: { equals: 'published' } }] : [];

    const placeholder = await count(payload, source.collection, {
      and: [
        ...live,
        { placeholderNote: { exists: true } },
        { placeholderNote: { not_equals: '' } },
      ],
    });
    const published = await count(payload, source.collection, {
      ...(live.length > 0 ? { and: live } : {}),
    });

    content.push({ collection: source.collection, ready: published - placeholder, placeholder });
  }

  return {
    generatedAt: new Date().toISOString(),
    days,
    leads: {
      total: leadsTotal,
      recent: leadsRecent,
      open: byStatus.find((entry) => entry.key === 'new')?.count ?? 0,
      byStatus,
      byKind,
      bySite,
    },
    orders: {
      total: ordersTotal,
      issued,
      paid,
      cancelled,
      unpaidValue,
      paidValue,
    },
    subscriptions: { active, pending, expired, cancelled: subsCancelled },
    people: { accounts, newsletter, trackingConsent, secondFactor },
    content,
    external: { apr, rates },
    empty: leadsTotal === 0 && ordersTotal === 0,
  };
}
