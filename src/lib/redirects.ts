import { payloadClient } from '@/lib/payload/client';
import type { SiteKey } from '@/lib/site';

/**
 * An address an editor has retired, from Admin → Preusmerenja.
 *
 * The collection has been in the admin since the first round and nothing
 * ever read it, so a row typed there did nothing: the page still answered
 * 404. It is read here, in the one place a page is found to be missing.
 *
 * The table in `retired-paths.ts` is the other half of this: addresses the
 * code itself retired, which have to keep working on a database nobody has
 * migrated. This half is the one Veljko can add to without a deployment.
 */
export async function redirectFor(site: SiteKey, path: string): Promise<string | null> {
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path;
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'redirects',
    where: {
      and: [{ site: { equals: site } }, { from: { in: [clean, `${clean}/`] } }],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const row = found.docs[0] as { to?: unknown } | undefined;
  const to = typeof row?.to === 'string' ? row.to.trim() : '';
  // Only a path of ours, never an address somebody typed into a field: a
  // redirect to another site is an open redirect with a nicer name.
  if (!to.startsWith('/')) return null;
  return to === clean ? null : to;
}
