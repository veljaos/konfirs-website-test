import type { Metadata } from 'next';
import { localePaths } from '@/lib/i18n/available';
import {
  LOCALE_META,
  OFFERED_LOCALES,
  SCRIPT_AWARE_LOCALES,
  type Locale,
  type Script,
} from '@/lib/i18n/locales';
import { absoluteUrl, withScript } from '@/lib/i18n/paths';
import type { PathByLocale } from '@/lib/i18n/addresses-of';
import { applyScript } from '@/lib/i18n/script';
import { requestContext } from '@/lib/request-context';
import { siteConfig, siteOrigin, type SiteKey } from '@/lib/site';
import { headTitle, withYear } from './words';

/**
 * One builder for every page's head.
 *
 * A page has up to three addresses: Serbian in Latin, the same in Cyrillic
 * at `?pismo=cir`, and English. Each is a page of its own to a search
 * engine: it names itself as canonical, it has a title and a description in
 * its own letters, and all of them carry the same list of the others, itself
 * included. A Cyrillic page that called the Latin one its canonical was
 * asking to be dropped, and was.
 */
export interface PageMetadataInput {
  site: SiteKey;
  locale: Locale;
  /** The public path, without the locale prefix. */
  path: string;
  title: string;
  description?: string | null;
  seo?: Record<string, unknown> | null;
  imageUrl?: string | null;
  type?: 'website' | 'article';
  publishedAt?: string | null;
  updatedAt?: string | null;
  /** The year the figures on the page are of, for `{godina}` in the title. */
  year?: number | null;
  author?: string | null;
}

/** The full address of a page as this reader has it, script included. */
export function pageUrl(path: string, site: SiteKey, locale: Locale, script: Script): string {
  const address = absoluteUrl(path, site, locale);
  return script === 'cir' && SCRIPT_AWARE_LOCALES.includes(locale)
    ? withScript(address, 'cir')
    : address;
}

/** The tag of the language and the letters a page is in. */
export function languageTag(locale: Locale, script: Script): string {
  const meta = LOCALE_META[locale];
  return script === 'cir' && meta.cyrillicHrefLang ? meta.cyrillicHrefLang : meta.htmlLang;
}

/** Every address a page has, the same list whichever of them is asked. */
export async function alternates(
  site: SiteKey,
  locale: Locale,
  path: string,
): Promise<Record<string, string>> {
  // The same answer the language menu gives.
  return versionsOf(site, await localePaths(site, locale, path), { locale, path });
}

/** The rule itself, for the head of a page and for the sitemap. */
export function versionsOf(
  site: SiteKey,
  paths: PathByLocale,
  asked: { locale: Locale; path: string },
): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const one of OFFERED_LOCALES) {
    const here = paths[one];
    if (here === undefined) continue;
    const meta = LOCALE_META[one];
    languages[meta.htmlLang] = pageUrl(here, site, one, 'lat');
    if (meta.cyrillicHrefLang) languages[meta.cyrillicHrefLang] = pageUrl(here, site, one, 'cir');
  }
  languages['x-default'] = pageUrl(
    paths.sr ?? asked.path,
    site,
    paths.sr === undefined ? asked.locale : 'sr',
    'lat',
  );
  return languages;
}

/** A picture address a stranger's server can open. */
function absolute(url: string, site: SiteKey): string {
  return url.startsWith('/') ? `${siteOrigin(site)}${url}` : url;
}

/** The share picture for a page with none of its own: its title, drawn. */
export function shareImage(site: SiteKey, title: string, author?: string | null): string {
  const query = new URLSearchParams({ site, title });
  if (author) query.set('author', author);
  return `${siteOrigin(site)}/api/og?${query.toString()}`;
}

/** What the admin says about a page that code draws and no row stands for. */
async function routeWords(
  site: SiteKey,
  locale: Locale,
  path: string,
): Promise<Record<string, unknown>> {
  try {
    const { siteSettings } = await import('@/lib/payload/queries');
    const settings = (await siteSettings(site, locale)) as {
      routeWords?: { path?: string; title?: string; description?: string }[];
    } | null;
    return { ...settings?.routeWords?.find((one) => one.path === path) };
  } catch {
    return {};
  }
}

export async function pageMetadata(input: PageMetadataInput): Promise<Metadata> {
  const { site, locale } = input;
  const config = siteConfig(site);
  const { script } = await requestContext();
  const inScript = (text: string) => applyScript(text, locale, script);

  const seo = input.seo ?? (await routeWords(site, locale, input.path));
  const own = withYear(input.title, input.year);
  const title = inScript(headTitle(asText(seo.title), input.title, config.name, input.year));
  const description = inScript(
    withYear(asText(seo.description) ?? input.description ?? config.blurb, input.year),
  );
  const canonical = pageUrl(input.path, site, locale, script);
  const noindex = seo.noindex === true;
  const uploaded = seo.ogImage as { url?: string | null } | null | undefined;
  const image =
    asText(uploaded?.url) ?? input.imageUrl ?? shareImage(site, inScript(own), input.author);
  const images = [{ url: absolute(image, site), width: 1200, height: 630 }];

  return {
    // Whole, because the name of the site is already in it, once.
    title: { absolute: title },
    description,
    alternates: {
      canonical,
      languages: await alternates(site, locale, input.path),
      ...(/^\/blog(?:\/|$)/.test(input.path)
        ? { types: { 'application/rss+xml': `${siteOrigin(site)}/feed.xml` } }
        : {}),
    },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: {
      type: input.type ?? 'website',
      title,
      description,
      url: canonical,
      siteName: config.name,
      locale: languageTag(locale, script).replaceAll('-', '_'),
      images,
      publishedTime: input.publishedAt ?? undefined,
      modifiedTime: input.updatedAt ?? undefined,
    },
    twitter: { card: 'summary_large_image', title, description, images: [images[0]!.url] },
  };
}

function asText(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null;
}
