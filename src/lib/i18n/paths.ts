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
  // Already in this language: a link that was looked up carries its prefix.
  if (new RegExp(`^/${locale}(?=[/?#]|$)`).test(clean)) return clean;
  return clean === '/' ? `/${locale}` : `/${locale}${clean.replace(/\/+$/, '')}`;
}

/** Absolute URL, for canonical tags, sitemaps, e-mails and cross-host links. */
export function absoluteUrl(path: string, site: SiteKey, locale: Locale = DEFAULT_LOCALE): string {
  return `${siteOrigin(site)}${localePath(path, locale)}`;
}

/**
 * One of the three legal pages, from wherever it is linked.
 *
 * The privacy policy, the terms and the cookie page are written once and
 * live on konfirs.com. Five copies would drift apart, and a visitor who
 * reads the policy on Liro and the policy on Insights has to find the same
 * sentences. So a host that is not www links to them absolutely, and www
 * links to them as it links to any of its own pages.
 *
 * Every consent line in every form goes through this. A form that built the
 * path itself is how four hosts came to link to a page that answers 404.
 *
 * The text is in Serbian in every language of the site: a translation that
 * nobody answers for is not something to agree to.
 */
export function legalUrl(path: string, site: SiteKey): string {
  return site === 'www' ? localePath(path, DEFAULT_LOCALE) : absoluteUrl(path, 'www');
}

/**
 * Withdrawing from a purchase is one page, on the Akademija, linked from the
 * checkout and the account on every host.
 */
export function withdrawalUrl(site: SiteKey, locale: Locale, order?: string): string {
  const path = '/odustanak';
  const base =
    site === 'akademija' ? localePath(path, locale) : absoluteUrl(path, 'akademija', locale);
  return order ? `${base}?predracun=${encodeURIComponent(order)}#izjava` : base;
}

/** The path of the privacy policy, which is what the forms ask for. */
export function privacyUrl(site: SiteKey): string {
  return legalUrl('/pravno/obrada-podataka-o-licnosti', site);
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
