/**
 * URL building. The default locale has no prefix (`/usluge`), every other
 * locale carries its code (`/en/services`). The site is never in the URL: it
 * is the host, and the middleware puts it into the path only internally.
 */

import { DEFAULT_LOCALE, type Locale, type Script } from './locales';
import { siteOrigin, type SiteKey } from '../site';

/** A public path for a locale: `/kontakt` on sr, `/en/contact` on en. */
export function localePath(path: string, locale: Locale): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean === '/' ? '/' : clean.replace(/\/+$/, '');
  return clean === '/' ? `/${locale}` : `/${locale}${clean.replace(/\/+$/, '')}`;
}

/** Absolute URL, for canonical tags, sitemaps, e-mails and cross-host links. */
export function absoluteUrl(path: string, site: SiteKey, locale: Locale = DEFAULT_LOCALE): string {
  return `${siteOrigin(site)}${localePath(path, locale)}`;
}

/** The same path with the script query added, for the script switcher. */
export function withScript(path: string, script: Script): string {
  const [base = '/', query = ''] = path.split('?');
  const params = new URLSearchParams(query);
  if (script === 'lat') params.delete('pismo');
  else params.set('pismo', script);
  const rest = params.toString();
  return rest ? `${base}?${rest}` : base;
}

/** Strip the internal `/site/locale` prefix the middleware added. */
export function publicPathFromInternal(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean);
  const rest = parts.slice(2).join('/');
  return rest ? `/${rest}` : '/';
}
