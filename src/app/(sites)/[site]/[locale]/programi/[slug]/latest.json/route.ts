import { notFound } from 'next/navigation';
import { isPreparing, programBySlug, releasesOf } from '@/lib/programs-data';
import { latestJson, newestStable } from '@/lib/programs';
import { isLocale } from '@/lib/i18n/locales';
import { serves } from '@/lib/routes';
import { isSiteKey, siteOrigin } from '@/lib/site';

export const dynamic = 'force-dynamic';

/**
 * What the newest stable build is, in a shape a program can read.
 *
 * A program that wants to know whether it is out of date should not have to
 * scrape a page for it. This answers with the version, the date and, per
 * platform, the address, the format, the size and the SHA-256.
 *
 * It is open to anybody and carries CORS, because the thing asking is a
 * desktop program, not a browser on this site.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ site: string; locale: string; slug: string }> },
): Promise<Response> {
  const { site, locale, slug } = await context.params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'programi')) notFound();

  const program = await programBySlug(slug, locale);
  if (!program) notFound();

  // A program still being made has no current build, whatever is stored.
  const releases = isPreparing(program)
    ? []
    : await releasesOf(program.id as string | number, locale);
  const body = latestJson(
    { slug: String(program.slug ?? slug), name: String(program.name ?? '') },
    newestStable(releases),
    siteOrigin(site),
  );

  return Response.json(body, {
    headers: {
      'cache-control': 'public, max-age=300',
      'access-control-allow-origin': '*',
    },
  });
}
