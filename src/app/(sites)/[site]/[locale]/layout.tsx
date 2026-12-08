import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { SiteShell } from '@/components/shell/site-shell';
import { isLocale } from '@/lib/i18n/locales';
import { requestContext } from '@/lib/request-context';
import { isSiteKey } from '@/lib/site';

/**
 * Two routes carry their own chrome: the questionnaire and everything under
 * the sign-in. Both are pages with one job, both show the wordmark and no
 * navigation, and both lay out their own column, so the shell with its
 * header, announcement and footer would be in the way rather than around
 * them. They render `FocusShell` themselves.
 */
const FOCUSED = [
  /^\/upitnik(?:\/|$)/,
  /^\/nalog\/prijava(?:\/|$)/,
  /^\/nalog\/registracija$/,
  /^\/nalog\/lozinka$/,
];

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

  const { path } = await requestContext();
  if (FOCUSED.some((pattern) => pattern.test(path))) return <>{children}</>;

  return <SiteShell>{children}</SiteShell>;
}
