import { cache } from 'react';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { payloadClient } from '@/lib/payload/client';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { follow, type RedirectRow } from '@/lib/seo/moves';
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
export const redirectRows = cache(async (site: SiteKey): Promise<RedirectRow[]> => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'redirects',
    where: { site: { equals: site } },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  return docs.map((row) => ({ from: row.from, to: row.to, permanent: row.permanent !== false }));
});

export async function redirectFor(site: SiteKey, path: string): Promise<RedirectRow | null> {
  return follow(await redirectRows(site), path);
}

/**
 * There is no page here. If there used to be one, the reader is taken to
 * where it is now; otherwise the address answers 404. Every page that looks
 * a row up by its address ends here, so a moved post, term or document is
 * found the same way a moved page is.
 */
export async function movedOrNotFound(site: SiteKey, locale: Locale, path: string): Promise<never> {
  const moved = await redirectFor(site, localePath(path, locale));
  if (moved?.permanent) permanentRedirect(moved.to);
  if (moved) redirect(moved.to);
  notFound();
}
