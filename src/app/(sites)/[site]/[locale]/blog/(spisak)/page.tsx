import type { Metadata } from 'next';
import { FeaturedPost } from '@/components/sections/featured-post';
import { PostList } from '@/components/sections/post-list';
import { Section, SectionHeading } from '@/components/sections/section';
import { SearchBox } from '@/components/search/search-box';
import { TabsNav } from '@/components/ui/tabs-nav';
import { localePath } from '@/lib/i18n/paths';
import { listByCollection, listPosts } from '@/lib/payload/queries';
import { serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isLocale, type Locale } from '@/lib/i18n/locales';
import { isSiteKey } from '@/lib/site';
import { applyScript } from '@/lib/i18n/script';
import { blogContext, toCards } from '../_lib';

const PER_PAGE = 12;

export const revalidate = 300;

/**
 * The blog index, per host. Every host has one; the posts are filtered by the
 * host they belong to, so Liro's writing does not appear on Konfirs.
 *
 * The shape of it, in order: the search box, the topics as tabs, the newest
 * post given room, then the grid, then one more page of it. A reader who
 * arrives knowing what they want searches; a reader who does not, browses.
 *
 * Paging is a query parameter rather than a path segment, because a page
 * number is not a thing anyone links to on purpose and `/blog/2` would
 * collide with a category called "2". The button says "Učitajte još" and is
 * a link to the next page: the posts already read stay on the screen only
 * in a reader's memory, which is what the back button is for.
 */
export default async function BlogIndex({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale } = await params;
  const query = await searchParams;
  const { index, labels, locale: loc, script, site: key } = await blogContext(site, locale);

  const page = Math.max(
    1,
    Number(Array.isArray(query.strana) ? query.strana[0] : query.strana) || 1,
  );

  const [posts, categories] = await Promise.all([
    listPosts({ site: key, locale: loc, limit: PER_PAGE, page }),
    listByCollection('categories', { site: key, locale: loc, limit: 50, sort: 'order' }),
  ]);

  const cards = toCards(posts.docs, loc, script);
  const topics = applyScript(categories.docs, loc, script) as Record<string, unknown>[];

  // The newest post leads the page, and the grid is what follows it. On the
  // second page there is nothing to lead with: the reader is already here.
  const featured = page === 1 ? cards[0] : undefined;
  const rest = featured ? cards.slice(1) : cards;

  return (
    <>
      <Section spacing="tight" centred>
        <SectionHeading heading={index('title')} intro={index('lead')} level={1} align="center" />
        <SearchBox
          action={localePath('/pretraga', loc)}
          label={index('searchLabel')}
          placeholder={index('searchPlaceholder')}
          shortPlaceholder={index('searchPlaceholderShort')}
          submit={index('searchLabel')}
          className="mt-6"
        />
        <TabsNav
          className="mt-8"
          label={index('allCategories')}
          items={[
            {
              key: 'all',
              label: index('allCategories'),
              href: localePath('/blog', loc),
              current: true,
            },
            ...topics.map((topic) => ({
              key: String(topic.id),
              label: String(topic.name ?? ''),
              href: localePath(`/blog/${String(topic.slug)}`, loc),
            })),
          ]}
        />
      </Section>

      {featured ? (
        <FeaturedPost
          post={featured}
          locale={loc}
          label={index('featured')}
          readLabel={index('read')}
          readingTime={labels.readingTime}
          validFor={labels.validFor}
          validPast={labels.validPast}
          closeAbove
        />
      ) : null}

      {rest.length ? (
        <PostList posts={rest} locale={loc} labels={labels} />
      ) : featured ? null : (
        <Section>
          <p className="text-ink-body">{index('empty')}</p>
        </Section>
      )}

      {posts.totalPages > 1 ? (
        <Section spacing="tight">
          <nav
            aria-label={index('page', { page, total: posts.totalPages })}
            className="border-border flex flex-col items-center gap-4 border-t pt-8"
          >
            {posts.hasNextPage ? (
              <a
                href={pageHref(loc, page + 1)}
                rel="next"
                className="border-border-control text-ink hover:border-accent inline-flex min-h-12 items-center rounded-[var(--radius-sm)] border px-6 font-medium transition-colors"
              >
                {index('loadMore')}
              </a>
            ) : null}
            <p className="text-ink-muted flex items-center gap-4 text-sm">
              {posts.hasPrevPage ? (
                <a
                  href={pageHref(loc, page - 1)}
                  rel="prev"
                  className="text-accent-text underline underline-offset-4"
                >
                  {index('newer')}
                </a>
              ) : null}
              <span>{index('page', { page, total: posts.totalPages })}</span>
            </p>
          </nav>
        </Section>
      ) : null}
    </>
  );
}

function pageHref(locale: Locale, page: number): string {
  const path = localePath('/blog', locale);
  return page <= 1 ? path : `${path}?strana=${page}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'blog')) return {};
  const { index } = await blogContext(site, locale);
  return pageMetadata({
    site,
    locale,
    path: '/blog',
    title: index('title'),
    description: index('lead'),
  });
}
