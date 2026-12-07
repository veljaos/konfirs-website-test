import { notFound } from 'next/navigation';
import { isLocale, type Locale } from '@/lib/i18n/locales';
import { requireRoute } from '@/lib/routes';
import { isSiteKey, type SiteKey } from '@/lib/site';

/**
 * The account pages live on every host, because one account works on all of
 * them: the session cookie is set on the parent domain. Each page starts the
 * same way, so the check is here rather than copied eight times.
 */
export async function accountContext(
  params: Promise<{ site: string; locale: string }>,
): Promise<{ site: SiteKey; locale: Locale }> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'nalog');
  return { site, locale };
}
