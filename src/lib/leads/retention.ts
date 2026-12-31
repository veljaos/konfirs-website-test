import type { Payload } from 'payload';
import type { LeadKind } from '@/lib/forms/kinds';

/** What the setting says until somebody changes it. */
export const INQUIRY_MONTHS = 3;

/**
 * A subscription and a place in a queue are not an inquiry that waits for an
 * answer: a newsletter lasts until the person leaves it, and somebody who
 * asked to be told when a training starts is told first.
 */
const NOT_INQUIRIES: LeadKind[] = ['newsletter'];
const UNTIL_TOLD: LeadKind[] = ['academy-interest'];

export async function inquiryMonths(payload: Payload): Promise<number> {
  const settings = await payload
    .findGlobal({
      slug: 'siteSettings',
      depth: 0,
      select: { inquiryMonths: true },
      overrideAccess: true,
    })
    .catch(() => null);
  const months = settings?.inquiryMonths;
  return typeof months === 'number' && months >= 1 ? Math.round(months) : INQUIRY_MONTHS;
}

/** The same day so many months earlier; 31 May less three is 28 February. */
export function monthsBefore(moment: Date, months: number): Date {
  const out = new Date(moment);
  const day = out.getUTCDate();
  out.setUTCDate(1);
  out.setUTCMonth(out.getUTCMonth() - months);
  const last = new Date(Date.UTC(out.getUTCFullYear(), out.getUTCMonth() + 1, 0)).getUTCDate();
  out.setUTCDate(Math.min(day, last));
  return out;
}

/**
 * Deletes the inquiries that did not become work, with their files, once
 * nobody has written for the time the setting says.
 *
 * "Written" is the day it arrived or the day in "Poslednja poruka", which is
 * later when the correspondence went on by mail. An inquiry marked "Dobijen"
 * is work and is not touched. What is logged is a number and never whose.
 */
export async function deleteOldInquiries(
  payload: Payload,
  now = new Date(),
): Promise<{ deleted: number; files: number; failed: number }> {
  const before = monthsBefore(now, await inquiryMonths(payload)).toISOString();
  const quiet = (field: string) => ({
    or: [{ [field]: { exists: false } }, { [field]: { less_than: before } }],
  });
  const { docs } = await payload.find({
    collection: 'leads',
    where: {
      and: [
        { status: { not_equals: 'won' } },
        { kind: { not_in: NOT_INQUIRIES } },
        { createdAt: { less_than: before } },
        quiet('answeredAt'),
        {
          or: [{ kind: { not_in: UNTIL_TOLD } }, { academyNotifiedAt: { less_than: before } }],
        },
      ],
    },
    select: { files: true },
    depth: 0,
    limit: 500,
    overrideAccess: true,
  });

  const out = { deleted: 0, files: 0, failed: 0 };
  for (const lead of docs) {
    try {
      const listed = (lead.files ?? []).map((one) => (typeof one === 'object' ? one.id : one));
      // The files first: a row that is gone cannot say which were its own.
      const files = await payload.delete({
        collection: 'privateUploads',
        where: { or: [{ lead: { equals: lead.id } }, { id: { in: listed } }] },
        overrideAccess: true,
      });
      if (files.errors.length) throw new Error('files');
      await payload.delete({ collection: 'leads', id: lead.id, overrideAccess: true });
      out.files += files.docs.length;
      out.deleted += 1;
    } catch {
      out.failed += 1;
    }
  }

  // Attached and never sent: there is no inquiry that would carry it out.
  const loose = await payload.find({
    collection: 'privateUploads',
    where: { and: [{ lead: { exists: false } }, { createdAt: { less_than: before } }] },
    select: { filename: true },
    depth: 0,
    limit: 500,
    overrideAccess: true,
  });
  for (const { id } of loose.docs) {
    // The same collection holds fiscal receipts, and an inquiry that names a
    // file the file does not name back is still its inquiry.
    const [leads, orders] = await Promise.all([
      payload.count({
        collection: 'leads',
        where: { files: { in: [id] } },
        overrideAccess: true,
      }),
      payload.count({
        collection: 'orders',
        where: { fiscalReceiptFile: { equals: id } },
        overrideAccess: true,
      }),
    ]);
    if (leads.totalDocs || orders.totalDocs) continue;
    try {
      await payload.delete({ collection: 'privateUploads', id, overrideAccess: true });
      out.files += 1;
    } catch {
      out.failed += 1;
    }
  }
  return out;
}
