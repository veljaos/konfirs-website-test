import { headers } from 'next/headers';
import { cache } from 'react';
import { DEFAULT_LOCALE, isLocale, type Locale, type Script } from '@/lib/i18n/locales';
import {
  applyScript,
  LOCALE_HEADER,
  PATH_HEADER,
  SCRIPT_HEADER,
  SITE_HEADER,
  normaliseScript,
} from '@/lib/i18n/script';
import { DEFAULT_SITE, isSiteKey, type SiteKey } from '@/lib/site';

export interface RequestContext {
  site: SiteKey;
  locale: Locale;
  script: Script;
  /** The path as the reader sees it, without the internal site and locale. */
  path: string;
}

/**
 * What the middleware worked out about this request. Read once per request:
 * `cache` makes repeated calls in one render free.
 */
export const requestContext = cache(async (): Promise<RequestContext> => {
  const headerList = await headers();
  const siteHeader = headerList.get(SITE_HEADER) ?? undefined;
  const localeHeader = headerList.get(LOCALE_HEADER) ?? undefined;

  return {
    site: isSiteKey(siteHeader) ? siteHeader : DEFAULT_SITE,
    locale: isLocale(localeHeader) ? localeHeader : DEFAULT_LOCALE,
    script: normaliseScript(headerList.get(SCRIPT_HEADER)),
    path: headerList.get(PATH_HEADER) ?? '/',
  };
});

/**
 * What a read brought back, in the script this reader reads.
 *
 * Every list a page draws for itself goes through here or through
 * `applyScript`. The cards of the blocks did not, and a Cyrillic page
 * showed the titles of the blog and of every calculator in Latin.
 */
export async function forReader<T>(value: T, locale: Locale): Promise<T> {
  const { script } = await requestContext();
  return applyScript(value, locale, script);
}
