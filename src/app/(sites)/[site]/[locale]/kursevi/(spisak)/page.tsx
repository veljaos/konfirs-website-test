import { Beside } from '@/components/content/related-pages';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Catalogue } from '@/components/academy/catalogue';
import { isLocale } from '@/lib/i18n/locales';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';

export const dynamic = 'force-dynamic';

/** The catalogue at its own address. The same component the home page uses. */
export default async function CataloguePage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'kursevi');

  return (
    <>
      <Catalogue site={site} locale={locale} query={await searchParams} />
      <Beside site={site} locale={locale} path="/kursevi" />
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'kursevi')) return {};
  const t = await getTranslations({ locale, namespace: 'academy' });

  return pageMetadata({
    site,
    locale,
    path: '/kursevi',
    title: t('title'),
    description: t('lead'),
  });
}
