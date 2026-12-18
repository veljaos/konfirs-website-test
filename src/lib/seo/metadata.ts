import type { Metadata } from 'next';
import { LOCALE_META, OFFERED_LOCALES, type Locale } from '@/lib/i18n/locales';
import { absoluteUrl } from '@/lib/i18n/paths';
import { siteConfig, type SiteKey } from '@/lib/site';

/**
 * One builder for every page's head. The canonical address is always the
 * Latin form, because the Cyrillic rendering is the same page in another
 * script; hreflang names both, plus every other locale, plus x-default.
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
  /**
   * The address this page has in each language, where they differ.
   *
   * A page translated into English usually has an English slug too, and an
   * hreflang built by sticking `/en` in front of the Serbian one then points
   * a search engine at an address that does not exist. `localePaths` knows
   * the real ones; a caller that has them passes them here.
   */
  paths?: Partial<Record<Locale, string>> | null;
}

export function pageMetadata(input: PageMetadataInput): Metadata {
  const config = siteConfig(input.site);
  const seo = input.seo ?? {};
  const title = asText(seo.title) ?? input.title;
  const description = asText(seo.description) ?? input.description ?? config.blurb;
  const canonical = absoluteUrl(input.path, input.site, input.locale);
  const noindex = seo.noindex === true;

  // Only the locales a reader is actually offered. An hreflang for a
  // language with no content points a search engine at a 404.
  const languages: Record<string, string> = {};
  const pathIn = (locale: Locale): string | null => {
    if (!input.paths) return input.path;
    return input.paths[locale] ?? null;
  };
  for (const locale of OFFERED_LOCALES) {
    const path = pathIn(locale);
    if (path === null) continue;
    languages[LOCALE_META[locale].htmlLang] = absoluteUrl(path, input.site, locale);
  }
  const cyrillic = LOCALE_META[input.locale].cyrillicHrefLang;
  if (cyrillic) {
    const url = new URL(absoluteUrl(pathIn(input.locale) ?? input.path, input.site, input.locale));
    url.searchParams.set('pismo', 'cir');
    languages[cyrillic] = url.toString();
  }
  languages['x-default'] = absoluteUrl(pathIn('sr') ?? input.path, input.site, 'sr');

  const ogImage =
    input.imageUrl ??
    `${absoluteUrl('/api/og', input.site, 'sr')}?title=${encodeURIComponent(title)}&site=${input.site}`;

  return {
    title,
    description,
    alternates: { canonical, languages },
    robots: noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: input.type ?? 'website',
      title,
      description,
      url: canonical,
      siteName: config.name,
      locale: LOCALE_META[input.locale].htmlLang,
      images: [{ url: ogImage, width: 1200, height: 630 }],
      publishedTime: input.publishedAt ?? undefined,
      modifiedTime: input.updatedAt ?? undefined,
    },
    twitter: { card: 'summary_large_image', title, description, images: [ogImage] },
  };
}

function asText(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null;
}
