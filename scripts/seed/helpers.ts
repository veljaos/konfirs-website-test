import type { Payload, Where } from 'payload';
import { richText, richTextWithHeadings } from '../../src/lib/payload/rich-text';

/**
 * Seeding is idempotent: every record is looked up first and updated rather
 * than duplicated, so `pnpm seed` can be run again on a database that
 * already has content without making a second copy of anything.
 */

/** Marks copy that was written to fill a page and must be replaced. */
export const PLACEHOLDER = '[PLACEHOLDER]';

export function placeholder(note: string): string {
  return `${PLACEHOLDER} ${note}`;
}

export interface SeedCounts {
  created: number;
  updated: number;
}

export const counts: Record<string, SeedCounts> = {};

function record(collection: string, kind: keyof SeedCounts): void {
  counts[collection] ??= { created: 0, updated: 0 };
  counts[collection][kind] += 1;
}

export async function upsert<T extends Record<string, unknown>>(
  payload: Payload,
  collection: string,
  where: Where,
  data: T,
): Promise<{ id: string | number }> {
  const existing = await payload.find({
    collection: collection as never,
    where: where as never,
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });

  const found = existing.docs[0] as { id: string | number } | undefined;

  if (found) {
    const updated = await payload.update({
      collection: collection as never,
      id: found.id,
      data: data as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    record(collection, 'updated');
    return { id: (updated as { id: string | number }).id };
  }

  const created = await payload.create({
    collection: collection as never,
    data: data as never,
    overrideAccess: true,
    context: { skipRevalidate: true },
  });
  record(collection, 'created');
  return { id: (created as { id: string | number }).id };
}

/** A page, looked up by host and slug. */
export function bySiteAndSlug(site: string, slug: string): Where {
  return { and: [{ site: { equals: site } }, { slug: { equals: slug } }] };
}

export function daysFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

export function isoDay(year: number, month: number, day: number): string {
  return new Date(Date.UTC(year, month - 1, day)).toISOString();
}

export { richText, richTextWithHeadings };
