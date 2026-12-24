import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { NewsletterForm } from '@/components/forms/newsletter-form';
import { cn } from '@/lib/cn';
import { FORM_CARD, Section, SectionHeading } from '@/components/sections/section';
import { isLocale } from '@/lib/i18n/locales';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';

export const revalidate = 3600;

/**
 * Signing up for the newsletter.
 *
 * Code rather than an editor's page, because every host serves this route
 * and the confirmation under it is code already: one page that works on all
 * five beats five pages that have to be written five times and then kept in
 * step with the address the confirmation e-mail points at.
 */
export default async function NewsletterPage({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'bilten');

  const t = await getTranslations('newsletter');

  return (
    <Section>
      <SectionHeading heading={t('title')} intro={t('lead')} level={1} align="center" />
      <div className={cn(FORM_CARD, 'mt-10')}>
        <NewsletterForm site={site} />
        <p className="mt-6 text-sm text-ink-body">{t('promise')}</p>
      </div>
    </Section>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'bilten')) return {};
  const t = await getTranslations({ locale, namespace: 'newsletter' });
  return pageMetadata({ site, locale, path: '/bilten', title: t('title'), description: t('lead') });
}
