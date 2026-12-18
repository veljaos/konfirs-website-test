import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { isLocale, type Locale } from '@/lib/i18n/locales';
import { applyScript } from '@/lib/i18n/script';
import type { PostCard } from '@/components/sections/post-list';
import { requestContext } from '@/lib/request-context';
import { requireRoute } from '@/lib/routes';
import { readingMinutes } from '@/lib/reading-time';
import { validityOf } from '@/lib/blog/validity';
import { isSiteKey, type SiteKey } from '@/lib/site';

/**
 * What every blog route needs before it can do anything: the host and locale
 * checked, the reader's script known, and the two label functions the post
 * list takes. Kept here rather than repeated in four files.
 *
 * It also decides whether this host has a blog at all, which is the one
 * question every blog route has to ask before anything else.
 *
 * This is a private folder by Next's rules (`_lib`), so it is not a route.
 */
export async function blogContext(site: string, locale: string) {
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'blog');
  const { script } = await requestContext();
  const t = await getTranslations('blog');
  const index = await getTranslations('blogIndex');
  const common = await getTranslations('common');

  return {
    site: site as SiteKey,
    locale: locale as Locale,
    script,
    t,
    index,
    labels: {
      readingTime: (minutes: number) => t('readingTime', { minutes }),
      seeAll: common('seeAll'),
      validFor: (year: number) => t('validFor', { year }),
      validPast: (year: number) => t('validPast', { year }),
    },
  };
}

type Row = Record<string, unknown>;

function text(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null;
}

function related(value: unknown): Row | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Row) : null;
}

/** A post row from Payload, as the card component wants it. */
export function toCard(row: Row): PostCard {
  const category = related(row.category);
  const author = related(row.author);
  const cover = related(row.cover);

  return {
    id: (row.id as string | number) ?? String(row.slug),
    title: String(row.title ?? ''),
    slug: String(row.slug ?? ''),
    excerpt: text(row.excerpt) ?? text(row.tldr),
    publishedAt: text(row.publishedAt),
    readingMinutes: readingMinutes(row.body),
    cover: cover ? { url: text(cover.url), alt: text(cover.alt), width: null, height: null } : null,
    categoryName: category ? text(category.name) : null,
    authorName: author ? text(author.name) : null,
    validityNote: text(row.validityNote),
    // The badge beside the category, not the sentence in the banner: the
    // banner is the editor's wording, this is the year and whether it has
    // run out, which is what a reader scanning a grid of cards needs.
    validity: validityOf(text(row.validFrom), text(row.validUntil)),
  };
}

/**
 * Convert a batch of rows for the reader's script, then shape them as cards.
 * The rows come from a runtime-chosen collection, so they arrive as unknown
 * and are coerced here, which is the one place that happens for a post.
 */
export function toCards(
  rows: readonly unknown[],
  locale: Locale,
  script: 'lat' | 'cir',
): PostCard[] {
  return (applyScript(rows as Row[], locale, script) as Row[]).map(toCard);
}
