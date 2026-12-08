import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Prose } from '@/components/content/prose';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { JsonLdScript } from '@/components/seo/json-ld';
import { PageHeading } from '@/components/content/page-heading';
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

interface Unit {
  title?: string;
  text?: string;
  duration?: string;
}

interface LessonRow {
  slug?: string;
  title?: string;
  summary?: string;
  order?: number;
  access?: 'public' | 'email' | 'subscription';
}

/**
 * One course: what it covers, in what order, and the lessons that exist.
 *
 * The syllabus and the lessons are two different things on purpose. The
 * syllabus is what the course promises, written by whoever designed it; the
 * lessons are the text that has actually been written so far. Showing the
 * first without the second would be a prospectus for something that does not
 * exist yet.
 */
export default async function CoursePage({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}) {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'kursevi');

  const { script } = await requestContext();
  const found = await docBySlug('courses', slug, locale, site);
  if (!found) notFound();

  const course = applyScript(found, locale, script) as Record<string, unknown>;
  const t = await getTranslations('courses');

  const lessonRows = await listByCollection('lessons', {
    locale,
    limit: 100,
    sort: 'order',
    where: { course: { equals: found.id } },
  });
  const lessons = applyScript(lessonRows.docs, locale, script) as LessonRow[];
  const units = Array.isArray(course.syllabus) ? (course.syllabus as Unit[]) : [];
  const title = String(course.title ?? '');

  return (
    <div className="section">
      <div className="container-site">
        <JsonLdScript
          data={breadcrumbJsonLd(
            [
              { label: t('title'), path: '/kursevi' },
              { label: title, path: `/kursevi/${slug}` },
            ],
            site,
            locale,
          )}
        />

        <div className="measure">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>
              {t(course.audience === 'owners' ? 'audienceOwners' : 'audienceAccountants')}
            </Badge>
            <Badge tone={course.certificate ? 'accent' : 'neutral'}>
              {t(course.certificate ? 'certificate' : 'noCertificate')}
            </Badge>
          </div>
          <PageHeading className="mt-4">{title}</PageHeading>
          <p className="mt-4 text-lg text-ink-body">{String(course.summary ?? '')}</p>
          <p className="mt-4 text-sm">
            <span className="text-ink-body">{t('price')}: </span>
            {typeof course.price === 'string' && course.price ? course.price : t('priceUnknown')}
          </p>
        </div>

        {course.body ? (
          <div className="mt-10">
            <Prose content={course.body as never} />
          </div>
        ) : null}

        {units.length ? (
          <section className="mt-12 measure">
            <h2 className="text-2xl">{t('syllabus')}</h2>
            <ol className="mt-4 flex flex-col gap-4">
              {units.map((unit, position) => (
                <li
                  key={`${unit.title ?? ''}-${String(position)}`}
                  className="border-s-2 border-border-control ps-4"
                >
                  <p className="font-medium">{unit.title}</p>
                  {unit.text ? <p className="mt-1 text-sm text-ink-body">{unit.text}</p> : null}
                  {unit.duration ? (
                    <p className="mt-1 text-sm text-ink-body">
                      {t('duration')}: {unit.duration}
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {lessons.length ? (
          <section className="mt-12 measure">
            <h2 className="text-2xl">{t('lessons')}</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {lessons.map((lesson) => (
                <li
                  key={lesson.slug}
                  className="rounded-[var(--radius-sm)] border border-border p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <Link
                      href={localePath(`/kursevi/${slug}/${String(lesson.slug ?? '')}`, locale)}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {lesson.title}
                    </Link>
                    {lesson.access === 'public' ? (
                      <span className="text-sm text-success">{t('firstFree')}</span>
                    ) : null}
                  </div>
                  {lesson.summary ? (
                    <p className="mt-1 text-sm text-ink-body">{lesson.summary}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="mt-12 measure">
          <p className="text-sm text-ink-body">{t('notAnLms')}</p>
          <Button asChild size="hero" className="mt-4">
            <Link href={localePath('/prijava', locale)}>{t('signUp')}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}): Promise<Metadata> {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'kursevi')) return {};

  const found = await docBySlug('courses', slug, locale, site);
  if (!found) return {};
  const course = found as Record<string, unknown>;

  return pageMetadata({
    site,
    locale,
    path: `/kursevi/${slug}`,
    title: String(course.title ?? ''),
    description: String(course.summary ?? ''),
    seo: course.seo as never,
  });
}
