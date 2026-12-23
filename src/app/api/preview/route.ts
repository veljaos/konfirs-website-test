import { draftMode, headers } from 'next/headers';
import { payloadClient } from '@/lib/payload/client';
import { DEFAULT_LOCALE, isLocale, type Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { isSiteKey, siteOrigin, type SiteKey } from '@/lib/site';

/**
 * The door Payload's live preview comes through.
 *
 * It checks that the person asking is staff, turns draft mode on for their
 * browser, and sends them to the public address of the document they are
 * editing. The pages themselves need no preview code: the queries in
 * lib/payload/queries ask for drafts when draft mode is on, and for published
 * rows only when it is not.
 *
 * Nothing here trusts the query string beyond the shape of it: the slug is
 * used to build a path and nothing else, and the collection must be one this
 * route knows how to address.
 */
export const dynamic = 'force-dynamic';

/** Where a document of each collection is read on the public site. */
const PATHS: Record<string, (slug: string) => string> = {
  pages: (slug) => (slug === 'home' || slug === '' ? '/' : `/${slug}`),
  posts: (slug) => `/blog/${slug}`,
  caseStudies: (slug) => `/studije/${slug}`,
  glossary: (slug) => `/recnik/${slug}`,
  industries: (slug) => `/knjigovodstvo-za/${slug}`,
  knowledgeBase: (slug) => `/baza-znanja/${slug}`,
  documents: (slug) => `/dokumenti/${slug}`,
  courses: (slug) => `/kursevi/${slug}`,
};

const STAFF = ['admin', 'editor'];

export async function GET(request: Request): Promise<Response> {
  const query = new URL(request.url).searchParams;
  const collection = query.get('collection') ?? 'pages';
  const slug = (query.get('slug') ?? '').replace(/^\/+/, '').slice(0, 200);
  const askedSite = query.get('site') ?? undefined;
  const askedLocale = query.get('locale') ?? undefined;

  const toPath = collection === 'lessons' ? null : PATHS[collection];
  if (!toPath && collection !== 'lessons') {
    return new Response('Unknown collection', { status: 400 });
  }

  const payload = await payloadClient();
  const headerList = await headers();
  const { user } = await payload.auth({ headers: headerList });
  const roles = (user as { roles?: string[] } | null)?.roles ?? [];
  if (!roles.some((role) => STAFF.includes(role))) {
    return new Response('Not allowed', { status: 401 });
  }

  const academy = collection === 'lessons' || collection === 'courses';
  const site: SiteKey = academy ? 'akademija' : isSiteKey(askedSite) ? askedSite : 'www';
  const locale: Locale = isLocale(askedLocale) ? askedLocale : DEFAULT_LOCALE;

  // Draft mode is a cookie for one host. The admin is open on one address and
  // the page may be on another, so the same question is asked again there.
  // The session is good on every host, so nothing else has to travel.
  const home = new URL(siteOrigin(site));
  const asked = headerList.get('x-forwarded-host') ?? headerList.get('host');
  if (asked && asked !== home.host && !query.has('tu')) {
    query.set('tu', '1');
    return Response.redirect(`${home.origin}/api/preview?${query.toString()}`, 307);
  }

  (await draftMode()).enable();

  // A lesson's address needs its training's slug, which the editor panel does
  // not have. It sends the id instead and the slug is resolved here.
  if (collection === 'lessons') {
    const id = Number(query.get('id'));
    if (!Number.isInteger(id) || id < 1) return new Response('Bad lesson', { status: 400 });
    const lesson = (await payload
      .findByID({ collection: 'lessons', id, depth: 1, locale, overrideAccess: true, draft: true })
      .catch(() => null)) as Record<string, unknown> | null;
    if (!lesson) return new Response('Not found', { status: 404 });
    const course = (typeof lesson.course === 'object' ? lesson.course : null) as Record<
      string,
      unknown
    > | null;
    const path = `/kursevi/${String(course?.slug ?? '')}/${String(lesson.slug ?? '')}`;
    return Response.redirect(`${siteOrigin('akademija')}${localePath(path, locale)}`, 307);
  }

  return Response.redirect(`${siteOrigin(site)}${localePath(toPath!(slug), locale)}`, 307);
}
