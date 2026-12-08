import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Section, SectionHeading } from '@/components/sections/section';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { listByCollection } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';

export const revalidate = 3600;

/**
 * The index of the trades we keep books for.
 *
 * The pages under it are a collection, so the index is built from the same
 * rows rather than from a list somebody has to remember to extend. Each
 * entry carries its own sentence, so the page is useful before anybody
 * clicks anything.
 */
export default async function IndustriesIndex({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'knjigovodstvo-za');
  const { script } = await requestContext();

  const t = await getTranslations('industries');
  // `industries` carries no site field: the trades belong to the main host,
  // which is the only one that serves this route.
  const found = await listByCollection('industries', { locale, limit: 200, sort: 'name' });
  const rows = applyScript(found.docs, locale, script) as Record<string, unknown>[];

  return (
    <Section>
      <SectionHeading heading={t('title')} intro={t('lead')} level={1} />
      {rows.length ? (
        <ul className="grid gap-8 md:grid-cols-2">
          {rows.map((row) => (
            <li key={String(row.id)}>
              <h2 className="text-lg">
                <a
                  href={localePath(`/knjigovodstvo-za/${String(row.slug)}`, locale)}
                  className="underline decoration-1 underline-offset-4 hover:text-accent-text hover:no-underline"
                >
                  {String(row.name ?? '')}
                </a>
              </h2>
              {row.summary ? (
                <p className="mt-1 text-sm text-ink-body">{String(row.summary)}</p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-body">{t('empty')}</p>
      )}
    </Section>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'knjigovodstvo-za')) return {};
  const t = await getTranslations({ locale, namespace: 'industries' });
  return pageMetadata({
    site,
    locale,
    path: '/knjigovodstvo-za',
    title: t('title'),
    description: t('lead'),
  });
}
