import { whatsAppLink } from '@/lib/whatsapp';
import { cache } from 'react';
import { draftMode } from 'next/headers';
import type { BasePayload, Where } from 'payload';
import { BUNDLED_TABLE, holidayTable, parseHolidays, type Holidays } from '@/lib/deadlines';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locales';
import type { SiteKey } from '@/lib/site';
import { addressesOn } from '@/lib/i18n/addresses';
import { SERBIAN_COLLECTIONS } from '@/lib/i18n/serbian-only';
import { inquiryMonths } from '@/lib/leads/retention';
import { NETWORKS } from '@/lib/networks';
import { payloadClient } from './client';

/**
 * Every read the public site does. One place, so caching, locale handling and
 * the "published only" rule are decided once rather than per page.
 *
 * `cache` deduplicates within a single render. Page-level caching is the
 * route's business: the collections' afterChange hooks clear the tags.
 *
 * Every read here passes `overrideAccess`, because the public site reads on
 * behalf of a visitor who is nobody in particular and must not be subject to
 * the admin's rules. That makes the published-only rule this file's own
 * responsibility rather than the collection's, which is what `publishedOnly`
 * below is for: without it an unpublished draft would be served to anyone who
 * guessed its address.
 */

type Doc = Record<string, unknown> & { id: string | number };

/**
 * True while an editor is previewing, from the cookie Payload's live preview
 * sets through /api/preview. Reading `isEnabled` does not count as dynamic
 * access, so pages keep their revalidate; calling `enable()` would, which is
 * why only the preview route does that.
 *
 * Outside a request, in the seed script or a test, there is no store at all
 * and the answer is simply no.
 */
export const previewing = cache(async (): Promise<boolean> => {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
});

/** Whether a collection keeps drafts, read from the config rather than a list. */
function hasDrafts(payload: BasePayload, collection: string): boolean {
  // The slug is chosen at runtime here, which the generated map cannot type.
  const collections = payload.collections as Record<string, { config: { versions?: unknown } }>;
  const versions = collections[collection]?.config.versions as
    { drafts?: unknown } | false | undefined;
  return typeof versions === 'object' && versions !== null && Boolean(versions.drafts);
}

/**
 * The condition that keeps unpublished work off the public site, and nothing
 * at all while previewing.
 */
async function publishedOnly(payload: BasePayload, collection: string): Promise<Where[]> {
  if (await previewing()) return [];
  return hasDrafts(payload, collection) ? [{ _status: { equals: 'published' } }] : [];
}

/** The WhatsApp link Veljko typed in the admin, or null. See lib/whatsapp.ts. */
export const whatsApp = cache(async (): Promise<string | null> => {
  const payload = await payloadClient();
  const global = await payload
    .findGlobal({
      slug: 'siteSettings',
      depth: 0,
      select: { whatsapp: true },
      overrideAccess: true,
    })
    .catch(() => null);
  return whatsAppLink(global?.whatsapp);
});

/** How long an inquiry that did not become work is kept, as the site says it. */
export const keptMonths = cache(async () => inquiryMonths(await payloadClient()));

/** The firm's own pages elsewhere, one list for the footer and for Google. */
export const networks = cache(async () => {
  const payload = await payloadClient();
  const global = await payload
    .findGlobal({
      slug: 'siteSettings',
      depth: 0,
      select: { networks: true },
      overrideAccess: true,
    })
    .catch(() => null);
  return (global?.networks ?? []).map(({ network, url }) => ({ name: NETWORKS[network], url }));
});

export const siteSettings = cache(async (site: SiteKey, locale: Locale) => {
  const payload = await payloadClient();
  const global = (await payload.findGlobal({
    slug: 'siteSettings',
    locale,
    depth: 2,
    overrideAccess: true,
  })) as { sites?: Array<Record<string, unknown>> };

  const row = (global.sites ?? []).find((entry) => entry.site === site);
  if (!row) return null;

  // An announcement bar disappears by itself after its date. The clock is
  // read here, where the data is fetched, rather than inside a component.
  const announcement = row.announcement as { until?: string | null } | null | undefined;
  if (announcement?.until && new Date(announcement.until).getTime() < Date.now()) {
    return { ...row, announcement: { ...announcement, enabled: false } };
  }

  return row;
});

/**
 * One document by slug, in a locale that may not have been written.
 *
 * A slug is localized, so a document translated into English has an English
 * address. A document that has not been translated has no slug in that
 * locale, and asking for it by its Serbian address would find nothing. So the
 * lookup falls back: find it by the default locale's slug, then read it in
 * the locale asked for, where Payload fills the untranslated fields from the
 * default locale.
 *
 * It is one function because every section needs the same answer. Pages had
 * this fallback and the glossary did not, so `/en/recnik` listed its entries
 * by their Serbian slugs and every one of those links answered 404. An
 * English reader who follows a link into an untranslated section gets the
 * Serbian text, which is the honest outcome and the one the hreflang tags
 * already promise.
 */
async function bySlugInLocale(
  collection: string,
  where: Where,
  locale: Locale,
  depth: number,
): Promise<Doc | null> {
  const payload = await payloadClient();
  const draft = await previewing();

  const found = await payload.find({
    collection: collection as never,
    where: where as never,
    locale,
    depth,
    limit: 1,
    draft,
    overrideAccess: true,
  });
  if (found.docs[0]) return found.docs[0] as unknown as Doc;

  if (locale === DEFAULT_LOCALE) return null;

  const byDefault = await payload.find({
    collection: collection as never,
    where: where as never,
    locale: DEFAULT_LOCALE,
    depth: 0,
    limit: 1,
    draft,
    overrideAccess: true,
  });
  const fallback = byDefault.docs[0] as { id: string | number } | undefined;
  if (!fallback) return null;

  const translated = await payload.findByID({
    collection: collection as never,
    id: fallback.id,
    locale,
    depth,
    draft,
    overrideAccess: true,
  });
  return (translated as unknown as Doc | undefined) ?? null;
}

/** A page by host and slug. */
export const pageBySlug = cache(async (site: SiteKey, slug: string, locale: Locale) => {
  const payload = await payloadClient();
  const where: Where = {
    and: [
      { site: { equals: site } },
      { slug: { equals: slug } },
      ...(await publishedOnly(payload, 'pages')),
    ],
  };
  return bySlugInLocale('pages', where, locale, 3);
});

export const postBySlug = cache(async (site: SiteKey, slug: string, locale: Locale) => {
  const payload = await payloadClient();
  const where: Where = {
    and: [
      { site: { equals: site } },
      { slug: { equals: slug } },
      ...(await publishedOnly(payload, 'posts')),
    ],
  };
  return bySlugInLocale('posts', where, locale, 2);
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
    ...(await publishedOnly(payload, 'posts')),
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
    options: {
      site?: SiteKey;
      locale: Locale;
      limit?: number;
      sort?: string;
      where?: Record<string, unknown>;
      /**
       * Drop rows that are still seeded or unconfirmed, by their
       * `placeholderNote`. Only for collections that carry one, and only
       * where an unconfirmed row would be a claim to a visitor and the
       * collection has no drafts to hold it: testimonials.
       */
      confirmedOnly?: boolean;
    },
  ) => {
    const payload = await payloadClient();
    const conditions: Where[] = [...(await publishedOnly(payload, collection))];
    if (options.site) conditions.push({ site: { equals: options.site } });
    if (options.where) conditions.push(options.where as Where);
    if (options.confirmedOnly && !(await previewing())) {
      conditions.push({
        or: [{ placeholderNote: { exists: false } }, { placeholderNote: { equals: '' } }],
      } as Where);
    }

    const found = await payload.find({
      collection: collection as never,
      where: conditions.length ? ({ and: conditions } as never) : undefined,
      locale: options.locale,
      limit: options.limit ?? 24,
      sort: options.sort as never,
      depth: 2,
      draft: await previewing(),
      overrideAccess: true,
    });

    // A row nobody has translated answers in Serbian words. In English it is
    // left out of the list, as it is of the menus and the sitemap.
    if (options.locale !== DEFAULT_LOCALE && options.site) {
      const rows = (await addressesOn(options.site)).filter((one) => one.collection === collection);
      const english = new Set(
        rows.filter((one) => one.paths[options.locale]).map((one) => String(one.id)),
      );
      if (rows.length && !SERBIAN_COLLECTIONS.includes(collection)) {
        found.docs = found.docs.filter((row) => english.has(String((row as { id: unknown }).id)));
      }
    }

    // The collection is chosen at runtime, so its generated type cannot be
    // known here. The rows are handed on as records and coerced at the single
    // boundary in components/blocks/render-blocks.tsx.
    return found as unknown as {
      docs: Doc[];
      totalDocs: number;
      totalPages: number;
      page?: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  },
);

export const docBySlug = cache(
  async (collection: string, slug: string, locale: Locale, site?: SiteKey) => {
    const payload = await payloadClient();
    const conditions: Where[] = [
      { slug: { equals: slug } },
      ...(await publishedOnly(payload, collection)),
    ];
    if (site) conditions.push({ site: { equals: site } });

    return bySlugInLocale(collection, { and: conditions } as Where, locale, 2);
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

export const statutoryFigures = cache(async () => {
  const payload = await payloadClient();
  return payload.findGlobal({ slug: 'statutoryFigures', depth: 0, overrideAccess: true });
});

/**
 * The non-working days, from the admin, with the bundled list behind them.
 *
 * An empty collection is not the same as an unreachable one, but the answer
 * is the same either way: fall back to the confirmed 2027 list, so the
 * calendar keeps checking holidays rather than quietly stopping.
 */
export const holidayList = cache(async (locale: Locale): Promise<Holidays> => {
  try {
    const payload = await payloadClient();
    const found = await payload.find({
      collection: 'holidays',
      locale,
      limit: 0,
      pagination: false,
      sort: 'date',
      depth: 0,
      overrideAccess: true,
    });
    const entries = parseHolidays(found.docs);
    if (entries.length) return holidayTable(entries);
  } catch {
    // Nothing to do but use the bundled list.
  }
  return BUNDLED_TABLE;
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
