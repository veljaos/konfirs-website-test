import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Paywall } from '@/components/access/paywall';
import { Prose } from '@/components/content/prose';
import { JsonLdScript } from '@/components/seo/json-ld';
import { PageHeading } from '@/components/content/page-heading';
import { accessVerdict } from '@/lib/access';
import { currentViewer } from '@/lib/auth/viewer';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { docBySlug, listByCollection } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';
import { requireRoute, serves } from '@/lib/routes';
import { isSiteKey } from '@/lib/site';

export const revalidate = 3600;

interface LessonRow {
  id: string | number;
  slug?: string;
  title?: string;
  summary?: string;
  order?: number;
  access?: 'public' | 'email' | 'subscription';
  body?: unknown;
}

/**
 * One lesson, as a page.
 *
 * That is the whole of the learning system in v1: a lesson is text with an
 * access level, and the first of each course is open so that anybody can see
 * what the writing is like before paying for the rest. A lesson a reader may
 * not have is not rendered at all, so its text is not in the page source
 * either; the summary above the wall is what they get.
 */
export default async function LessonPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string; lekcija: string }>;
}) {
  const { site, locale, slug, lekcija } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'kursevi');

  const { script } = await requestContext();
  const course = await docBySlug('courses', slug, locale, site);
  if (!course) notFound();

  const found = await docBySlug('lessons', lekcija, locale, site);
  if (!found) notFound();

  // A lesson is reached through its course: another course's lesson under
  // this path would be the same text at two addresses.
  const belongsTo = found.course;
  const courseId = typeof belongsTo === 'object' ? (belongsTo as { id?: unknown }).id : belongsTo;
  if (String(courseId) !== String(course.id)) notFound();

  const lesson = applyScript(found, locale, script) as unknown as LessonRow;
  const courseRow = applyScript(course, locale, script) as Record<string, unknown>;

  const t = await getTranslations('courses');
  const wall = await getTranslations('paywall');

  const viewer = await currentViewer();
  const verdict = accessVerdict(viewer, found as { access?: 'public' | 'email' | 'subscription' });

  const siblings = await listByCollection('lessons', {
    locale,
    limit: 100,
    sort: 'order',
    where: { course: { equals: course.id } },
  });
  const order = (siblings.docs as unknown as LessonRow[]).map((row) => String(row.slug ?? ''));
  const at = order.indexOf(lekcija);
  const previous = at > 0 ? order[at - 1] : undefined;
  const next = at >= 0 && at < order.length - 1 ? order[at + 1] : undefined;

  const coursePath = localePath(`/kursevi/${slug}`, locale);

  return (
    <div className="section">
      <div className="container-site">
        <JsonLdScript
          data={breadcrumbJsonLd(
            [
              { label: t('title'), path: '/kursevi' },
              { label: String(courseRow.title ?? ''), path: `/kursevi/${slug}` },
              { label: String(lesson.title ?? ''), path: `/kursevi/${slug}/${lekcija}` },
            ],
            site,
            locale,
          )}
        />

        <div className="measure">
          <p className="text-sm">
            <Link href={coursePath} className="text-accent-text underline underline-offset-4">
              {String(courseRow.title ?? '')}
            </Link>
          </p>
          <PageHeading className="mt-2">{String(lesson.title ?? '')}</PageHeading>
          {at >= 0 ? (
            <p className="mt-2 text-sm text-ink-body">
              {t('lessonOf', { current: at + 1, total: order.length })}
            </p>
          ) : null}
          {lesson.summary ? <p className="mt-4 text-lg text-ink-body">{lesson.summary}</p> : null}
        </div>

        <div className="mt-8">
          {verdict.allowed ? (
            <Prose content={lesson.body as never} />
          ) : (
            <Paywall
              verdict={verdict}
              locale={locale}

              labels={{
                loginTitle: wall('loginTitle'),
                loginBody: wall('loginBody'),
                loginAction: wall('loginAction'),
                subscriptionTitle: wall('subscriptionTitle'),
                subscriptionBody: wall('subscriptionBody'),
                subscriptionAction: wall('subscriptionAction'),
              }}
            />
          )}
        </div>

        <nav
          className="mt-12 flex flex-wrap justify-between gap-4 measure"
          aria-label={t('lessons')}
        >
          {previous ? (
            <Link
              href={localePath(`/kursevi/${slug}/${previous}`, locale)}
              className="text-accent-text underline underline-offset-4"
            >
              {t('previousLesson')}
            </Link>
          ) : (
            <Link href={coursePath} className="text-accent-text underline underline-offset-4">
              {t('backToCourse')}
            </Link>
          )}
          {next ? (
            <Link
              href={localePath(`/kursevi/${slug}/${next}`, locale)}
              className="text-accent-text underline underline-offset-4"
            >
              {t('nextLesson')}
            </Link>
          ) : null}
        </nav>
      </div>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string; lekcija: string }>;
}): Promise<Metadata> {
  const { site, locale, slug, lekcija } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'kursevi')) return {};

  const found = await docBySlug('lessons', lekcija, locale, site);
  if (!found) return {};
  const lesson = found as Record<string, unknown>;

  return pageMetadata({
    site,
    locale,
    path: `/kursevi/${slug}/${lekcija}`,
    title: String(lesson.title ?? ''),
    description: String(lesson.summary ?? ''),
  });
}
