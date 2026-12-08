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

/**
 * The path as the patterns above expect it: without the query.
 *
 * `requestContext` carries the whole address, query and all, because the
 * script and language switchers have to put a reader back where they found
 * them. Matched whole, `/nalog/registracija?pismo=cir` is not
 * `/nalog/registracija`, so the Cyrillic sign-up page was wrapped in the
 * site shell as well as its own, and answered with two main landmarks.
 */
function withoutQuery(path: string): string {
  return path.split('?')[0] ?? '/';
}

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
  const bare = withoutQuery(path);
  if (FOCUSED.some((pattern) => pattern.test(bare))) return <>{children}</>;

  return <SiteShell>{children}</SiteShell>;
}
