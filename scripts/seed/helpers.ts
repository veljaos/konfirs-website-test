import type { Payload, Where } from 'payload';
import { richText, richTextWithHeadings } from '../../src/lib/payload/rich-text';

/**
 * Seeding creates. It never overwrites.
 *
 * A row that is already there is left exactly as it was found and counted as
 * kept, because by the time a seed is run a second time the database is
 * somebody's work: a password that was changed, a page that was edited, a
 * holiday that was corrected. The seed's job is to fill what is empty.
 *
 * `--reset-samples` is the one exception, and only in development: it
 * refreshes rows that carry `sample: true`, which are the seeded examples and
 * nothing else.
 */

/** How this run may touch a row that already exists. */
export type SeedMode = 'create-only' | 'reset-samples';

let mode: SeedMode = 'create-only';

export function setSeedMode(next: SeedMode): void {
  mode = next;
}

export function seedMode(): SeedMode {
  return mode;
}

/** Marks copy that was written to fill a page and must be replaced. */
export const PLACEHOLDER = '[PLACEHOLDER]';

export function placeholder(note: string): string {
  return `${PLACEHOLDER} ${note}`;
}

export interface SeedCounts {
  created: number;
  kept: number;
  refreshed: number;
}

export const counts: Record<string, SeedCounts> = {};

function record(collection: string, kind: keyof SeedCounts): void {
  counts[collection] ??= { created: 0, kept: 0, refreshed: 0 };
  counts[collection][kind] += 1;
}

export async function upsert<T extends Record<string, unknown>>(
  payload: Payload,
  collection: string,
  where: Where,
  data: T,
): Promise<{ id: string | number; created: boolean }> {
  const existing = await payload.find({
    collection: collection as never,
    where: where as never,
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });

  const found = existing.docs[0] as { id: string | number; sample?: unknown } | undefined;

  if (found) {
    // A sample row may be refreshed on request, in development only. Anything
    // else is somebody's data from the moment it exists.
    if (mode === 'reset-samples' && found.sample === true && data.sample === true) {
      const refreshed = await payload.update({
        collection: collection as never,
        id: found.id,
        data: data as never,
        overrideAccess: true,
        context: { skipRevalidate: true, seed: true },
      });
      record(collection, 'refreshed');
      return { id: (refreshed as { id: string | number }).id, created: false };
    }
    record(collection, 'kept');
    return { id: found.id, created: false };
  }

  const created = await payload
    .create({
      collection: collection as never,
      data: data as never,
      // A draft may have gaps in it, here as in the admin.
      draft: data._status === 'draft',
      overrideAccess: true,
      context: { skipRevalidate: true, seed: true },
    })
    .catch((error: unknown) => {
      // Payload's message says only that a field is invalid. Which field, and
      // in which row, is in `data.errors`, and without it a seed failure is a
      // guessing game.
      throw new Error(`${collection}: ${describe(error, where)}`, { cause: error });
    });
  record(collection, 'created');
  return { id: (created as { id: string | number }).id, created: true };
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

/**
 * A global, written only while nobody has filled it in.
 *
 * Payload globals always exist, so "already there" cannot be a lookup: it is
 * a question about content. `filled` answers it for each one, and a global
 * that someone has edited is left alone like any other row.
 */
export async function seedGlobal(
  payload: Payload,
  slug: string,
  data: Record<string, unknown>,
  filled: (current: Record<string, unknown>) => boolean,
): Promise<void> {
  const current = (await payload.findGlobal({
    slug: slug as never,
    depth: 0,
    overrideAccess: true,
  })) as Record<string, unknown>;

  if (filled(current)) {
    record(`global:${slug}`, 'kept');
    return;
  }

  await payload.updateGlobal({
    slug: slug as never,
    data: data as never,
    overrideAccess: true,
    context: { skipRevalidate: true },
  });
  record(`global:${slug}`, 'created');
}

/**
 * The same global in another language.
 *
 * A localized field holds one value per language, and a global that exists
 * in Serbian is still empty in English. This writes that other language and
 * keeps the rule the rest of the seed keeps: it writes only where nothing
 * has been written, so a translation somebody edited is never overwritten.
 */
export async function seedGlobalLocale(
  payload: Payload,
  slug: string,
  locale: string,
  data: Record<string, unknown>,
  filled: (current: Record<string, unknown>) => boolean,
): Promise<void> {
  const current = (await payload.findGlobal({
    slug: slug as never,
    locale: locale as never,
    fallbackLocale: false as never,
    depth: 0,
    overrideAccess: true,
  })) as Record<string, unknown>;

  if (filled(current)) {
    record(`global:${slug}:${locale}`, 'kept');
    return;
  }

  await payload.updateGlobal({
    slug: slug as never,
    locale: locale as never,
    data: data as never,
    overrideAccess: true,
    context: { skipRevalidate: true },
  });
  record(`global:${slug}:${locale}`, 'created');
}

/** True when an array field already holds something. */
export function hasRows(value: unknown): boolean {
  return Array.isArray(value) && value.length > 0;
}
