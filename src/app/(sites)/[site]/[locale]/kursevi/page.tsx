import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { PageHeading } from '@/components/content/page-heading';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { listByCollection } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';

export const revalidate = 3600;

const AUDIENCES = ['owners', 'accountants'] as const;

type Audience = (typeof AUDIENCES)[number];

function isAudience(value: string | undefined): value is Audience {
  return value === 'owners' || value === 'accountants';
}

/**
 * The academy's list of courses, filtered by who they are for.
 *
 * There is no learning system behind this and the page says so: the material
 * is written, the first lesson of each course is open, and nothing tracks
 * anybody's progress. That is the v1 the brief asks for, and pretending
 * otherwise in the interface would be a promise nobody could keep.
 */
export default async function CoursesPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'kursevi');

  const query = await searchParams;
  const { script } = await requestContext();
  const t = await getTranslations('courses');

  const asked = Array.isArray(query.za) ? query.za[0] : query.za;
  const audience = isAudience(asked) ? asked : null;

  const found = await listByCollection('courses', {
    site,
    locale,
    limit: 50,
    sort: 'title',
    where: audience ? { audience: { equals: audience } } : undefined,
  });
  const courses = applyScript(found.docs, locale, script);

  const base = localePath('/kursevi', locale);

  return (
    <div className="section">
      <div className="container-site">
        <div className="measure">
          <PageHeading>{t('title')}</PageHeading>
          <p className="mt-4 text-lg text-ink-body">{t('lead')}</p>
        </div>

        <nav className="mt-8 flex flex-wrap gap-2" aria-label={t('title')}>
          <Chip href={base} active={!audience}>
            {t('allAudiences')}
          </Chip>
          {AUDIENCES.map((each) => (
            <Chip key={each} href={`${base}?za=${each}`} active={audience === each}>
              {t(each === 'owners' ? 'audienceOwners' : 'audienceAccountants')}
            </Chip>
          ))}
        </nav>

        {courses.length ? (
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {courses.map((row) => {
              const course = row as Record<string, unknown>;
              const slug = String(course.slug ?? '');
              return (
                <li
                  key={slug}
                  className="flex flex-col rounded-[var(--radius-lg)] border border-border bg-surface p-6"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>
                      {t(course.audience === 'owners' ? 'audienceOwners' : 'audienceAccountants')}
                    </Badge>
                    {course.certificate ? <Badge tone="accent">{t('certificate')}</Badge> : null}
                  </div>
                  <h2 className="mt-3 text-xl">
                    <Link
                      href={localePath(`/kursevi/${slug}`, locale)}
                      className="underline-offset-4 hover:underline"
                    >
                      {String(course.title ?? '')}
                    </Link>
                  </h2>
                  <p className="mt-2 text-ink-body">{String(course.summary ?? '')}</p>
                </li>
              );
            })}
          </ul>
        ) : (
          <Alert tone="info" title={t('empty')} className="mt-10" />
        )}

        <p className="mt-10 text-sm text-ink-body measure">{t('notAnLms')}</p>
      </div>
    </div>
  );
}

function Chip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={
        active
          ? 'rounded-full border border-accent bg-accent-soft px-4 py-2 text-sm font-medium'
          : 'rounded-full border border-border px-4 py-2 text-sm hover:bg-surface-sunken'
      }
    >
      {children}
    </Link>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'kursevi')) return {};
  const t = await getTranslations({ locale, namespace: 'courses' });

  return pageMetadata({
    site,
    locale,
    path: '/kursevi',
    title: t('title'),
    description: t('lead'),
  });
}
