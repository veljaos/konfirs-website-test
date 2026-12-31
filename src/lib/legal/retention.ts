import type { Payload } from 'payload';
import { monthsBefore } from '@/lib/leads/retention';
import { documentSettings } from '@/lib/documents/limit';
import { COMPLAINT_MONTHS, EVENT_MONTHS, SEARCH_MONTHS, VISIT_DAYS } from './values';

const DAY = 86_400_000;

/**
 * Everything the privacy policy says is deleted, and nothing else.
 *
 * The periods come from the settings the policy prints, so what is promised
 * and what is done are one number. Inquiries, recordings and the program
 * waiting list have jobs of their own, because each takes files with it.
 */
export async function forgetOldRecords(
  payload: Payload,
  now = new Date(),
): Promise<{ deleted: number }> {
  const global = async (slug: 'siteSettings' | 'withdrawal') =>
    ((await payload.findGlobal({ slug, depth: 0, overrideAccess: true }).catch(() => null)) ??
      {}) as unknown as Record<string, unknown>;
  const site = await global('siteSettings');
  const purchase = await global('withdrawal');
  const { windowDays } = await documentSettings(payload);
  const months = (value: unknown, otherwise: number): string =>
    monthsBefore(now, typeof value === 'number' && value >= 1 ? value : otherwise).toISOString();
  const days = (count: number): string => new Date(now.getTime() - count * DAY).toISOString();

  const old = [
    ['searchQueries', { createdAt: { less_than: months(site.searchMonths, SEARCH_MONTHS) } }],
    // With a person it lasts as long as the setting says; without one it is
    // only the mark of a visit, and goes with it.
    [
      'userEvents',
      {
        or: [
          { at: { less_than: months(site.eventMonths, EVENT_MONTHS) } },
          { and: [{ user: { exists: false } }, { at: { less_than: days(VISIT_DAYS) } }] },
        ],
      },
    ],
    ['documentUses', { createdAt: { less_than: days(windowDays) } }],
    [
      'complaints',
      {
        and: [
          { state: { in: ['closed', 'refused'] } },
          {
            receivedAt: {
              less_than: months(
                Math.max(Number(purchase.complaintMonths) || 0, COMPLAINT_MONTHS),
                COMPLAINT_MONTHS,
              ),
            },
          },
        ],
      },
    ],
  ] as const;

  let deleted = 0;
  for (const [collection, where] of old) {
    const { docs } = await payload.delete({
      collection,
      where: where as never,
      depth: 0,
      overrideAccess: true,
    });
    deleted += docs.length;
    // How many, and never whose.
    if (docs.length) payload.logger.info(`Retention: ${String(docs.length)} from ${collection}`);
  }
  return { deleted };
}
