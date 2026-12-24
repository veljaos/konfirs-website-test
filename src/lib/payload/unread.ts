import type { Payload } from 'payload';
import { sql } from '@payloadcms/db-postgres';

/**
 * Which texts nobody has read yet.
 *
 * The note says who has to do something, and nothing else. It does not
 * decide whether a page is public, whether a search engine is told about it
 * or whether the site's own search finds it: published means published. For
 * two rounds it did decide, the seed puts it on everything, and the sitemap
 * had seventeen of the main site's addresses and none of its services.
 */
export const UNREAD = 'Tekst još nije pročitan';

/** Where the note means "invented" and not "unread", so nothing reads it off. */
const CLAIMS = ['testimonials'];

export interface UnreadCollection {
  slug: string;
  label: string;
  drafts: boolean;
}

export function unreadCollections(payload: Pick<Payload, 'config'>): UnreadCollection[] {
  return payload.config.collections
    .filter(
      (one) =>
        !CLAIMS.includes(one.slug) &&
        one.flattenedFields.some((field) => field.name === 'placeholderNote'),
    )
    .map((one) => ({
      slug: one.slug,
      label: typeof one.labels.plural === 'string' ? one.labels.plural : one.slug,
      drafts: Boolean(one.versions?.drafts),
    }));
}

export const isUnreadNote = {
  and: [{ placeholderNote: { exists: true } }, { placeholderNote: { not_equals: '' } }],
};

export async function countUnread(
  payload: Payload,
): Promise<{ total: number; by: { slug: string; label: string; count: number }[] }> {
  const by = await Promise.all(
    unreadCollections(payload).map(async ({ slug, label }) => ({
      slug,
      label,
      count: (
        await payload.count({
          collection: slug as never,
          where: isUnreadNote as never,
          overrideAccess: true,
        })
      ).totalDocs,
    })),
  );
  const some = by.filter((one) => one.count > 0).sort((a, b) => b.count - a.count);
  return { total: some.reduce((sum, one) => sum + one.count, 0), by: some };
}

/**
 * Takes the note off.
 *
 * Written past Payload on purpose. Saying "I have read this" changes no
 * text: it must not publish a draft that waits over a live page, make a
 * version nobody will want to go back to, or move the date a search engine
 * is told the page changed on.
 */
export async function markRead(
  payload: Payload,
  collection: string,
  ids: number[],
): Promise<number> {
  if (!ids.length || !unreadCollections(payload).some((one) => one.slug === collection)) return 0;
  const table = collection.replace(/-/g, '_').replace(/[A-Z]/g, (one) => `_${one.toLowerCase()}`);
  const list = sql.join(
    ids.map((id) => sql`${id}`),
    sql`, `,
  );
  const db = payload.db.drizzle;
  const done = await db.execute(
    sql`update ${sql.identifier(table)} set placeholder_note = null
        where id in (${list}) and coalesce(placeholder_note, '') <> ''`,
  );
  await db.execute(
    sql`update ${sql.identifier(`_${table}_v`)} set version_placeholder_note = null
        where parent_id in (${list})`,
  );
  return done.rowCount ?? 0;
}
