import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { SiteShell } from '@/components/shell/site-shell';
import { isLocale } from '@/lib/i18n/locales';
import { isSiteKey } from '@/lib/site';

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ site: string; locale: string }>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  setRequestLocale(locale);

  return <SiteShell>{children}</SiteShell>;
}
