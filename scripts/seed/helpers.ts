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

  const created = await payload
    .create({
      collection: collection as never,
      data: data as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    })
    .catch((error: unknown) => {
      // Payload's message says only that a field is invalid. Which field, and
      // in which row, is in `data.errors`, and without it a seed failure is a
      // guessing game.
      throw new Error(`${collection}: ${describe(error, where)}`, { cause: error });
    });
  record(collection, 'created');
  return { id: (created as { id: string | number }).id };
}

/** A validation failure, said in full: which record, which field, and why. */
function describe(error: unknown, where: Where): string {
  const entry = error as { message?: string; data?: { errors?: unknown[] } };
  const fields = (entry.data?.errors ?? [])
    .map((item) => {
      const field = item as { path?: string; label?: string; message?: string };
      return `${field.path ?? field.label ?? '?'} (${field.message ?? 'invalid'})`;
    })
    .join(', ');
  return `${entry.message ?? String(error)} ${JSON.stringify(where)}${fields ? ` -> ${fields}` : ''}`;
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
