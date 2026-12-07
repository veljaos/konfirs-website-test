import { cache } from 'react';
import type { Where } from 'payload';
import type { Locale } from '@/lib/i18n/locales';
import type { SiteKey } from '@/lib/site';
import { payloadClient } from './client';

/**
 * Every read the public site does. One place, so caching, locale handling and
 * the "published only" rule are decided once rather than per page.
 *
 * `cache` deduplicates within a single render. Page-level caching is the
 * route's business: the collections' afterChange hooks clear the tags.
 */

type Doc = Record<string, unknown> & { id: string | number };

export const siteSettings = cache(async (site: SiteKey, locale: Locale) => {
  const payload = await payloadClient();
  const global = (await payload.findGlobal({
    slug: 'siteSettings',
    locale,
    depth: 2,
    overrideAccess: true,
  })) as { sites?: Array<Record<string, unknown>> };

  return (global.sites ?? []).find((entry) => entry.site === site) ?? null;
});

export const pageBySlug = cache(async (site: SiteKey, slug: string, locale: Locale) => {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'pages',
    where: { and: [{ site: { equals: site } }, { slug: { equals: slug } }] },
    locale,
    depth: 3,
    limit: 1,
    overrideAccess: true,
  });
  return (found.docs[0] as Doc | undefined) ?? null;
});

export const postBySlug = cache(async (site: SiteKey, slug: string, locale: Locale) => {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'posts',
    where: { and: [{ site: { equals: site } }, { slug: { equals: slug } }] },
    locale,
    depth: 2,
    limit: 1,
    overrideAccess: true,
  });
  return (found.docs[0] as Doc | undefined) ?? null;
});

export interface PostListOptions {
  site: SiteKey;
  locale: Locale;
  limit?: number;
  page?: number;
  categorySlug?: string;
  seriesId?: string | number;
  ids?: (string | number)[];
}

export const listPosts = cache(async (options: PostListOptions) => {
  const payload = await payloadClient();
  const conditions: Where[] = [
    { site: { equals: options.site } },
    { publishedAt: { less_than_equal: new Date().toISOString() } },
  ];
  if (options.categorySlug) conditions.push({ 'category.slug': { equals: options.categorySlug } });
  if (options.seriesId) conditions.push({ series: { equals: options.seriesId } });
  if (options.ids?.length) conditions.push({ id: { in: options.ids } });

  return payload.find({
    collection: 'posts',
    where: { and: conditions },
    locale: options.locale,
    sort: options.seriesId ? 'seriesOrder' : '-publishedAt',
    limit: options.limit ?? 12,
    page: options.page ?? 1,
    depth: 2,
    overrideAccess: true,
  });
});

export const listByCollection = cache(
  async (
    collection: string,
    options: { site?: SiteKey; locale: Locale; limit?: number; sort?: string; where?: Record<string, unknown> },
  ) => {
    const payload = await payloadClient();
    const conditions: Where[] = [];
    if (options.site) conditions.push({ site: { equals: options.site } });
    if (options.where) conditions.push(options.where as Where);

    return payload.find({
      collection: collection as never,
      where: conditions.length ? ({ and: conditions } as never) : undefined,
      locale: options.locale,
      limit: options.limit ?? 24,
      sort: options.sort as never,
      depth: 2,
      overrideAccess: true,
    });
  },
);

export const docBySlug = cache(
  async (collection: string, slug: string, locale: Locale, site?: SiteKey) => {
    const payload = await payloadClient();
    const conditions: Where[] = [{ slug: { equals: slug } }];
    if (site) conditions.push({ site: { equals: site } });

    const found = await payload.find({
      collection: collection as never,
      where: { and: conditions } as never,
      locale,
      depth: 2,
      limit: 1,
      overrideAccess: true,
    });
    return (found.docs[0] as Doc | undefined) ?? null;
  },
);

export const calculatorParameters = cache(async (locale: Locale) => {
  const payload = await payloadClient();
  return payload.findGlobal({
    slug: 'calculatorParameters',
    locale,
    depth: 0,
    overrideAccess: true,
  }) as Promise<{ years?: Array<Record<string, unknown>> }>;
});

export const deadlines = cache(async (locale: Locale) => {
  const payload = await payloadClient();
  return payload.findGlobal({
    slug: 'deadlines',
    locale,
    depth: 0,
    overrideAccess: true,
  }) as Promise<{ items?: Array<Record<string, unknown>> }>;
});

/** The subscriptions of one user, for the access check on a gated page. */
export const subscriptionsOf = cache(async (userId: string | number) => {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'subscriptions',
    where: { user: { equals: userId } },
    depth: 0,
    limit: 20,
    overrideAccess: true,
  });
  return found.docs as unknown as { status: string; validFrom?: string; validUntil?: string }[];
});
