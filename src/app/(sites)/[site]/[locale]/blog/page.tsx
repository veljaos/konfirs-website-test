import type { Metadata } from 'next';
import { PostList } from '@/components/sections/post-list';
import { Section, SectionHeading } from '@/components/sections/section';
import { Badge } from '@/components/ui/badge';
import { localePath } from '@/lib/i18n/paths';
import { listByCollection, listPosts } from '@/lib/payload/queries';
import { serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isLocale, type Locale } from '@/lib/i18n/locales';
import { isSiteKey } from '@/lib/site';
import { applyScript } from '@/lib/i18n/script';
import { blogContext, toCards } from './_lib';

const PER_PAGE = 12;

export const revalidate = 300;

/**
 * The blog index, per host. Every host has one; the posts are filtered by the
 * host they belong to, so Liro's writing does not appear on Konfirs.
 *
 * Paging is a query parameter rather than a path segment, because a page
 * number is not a thing anyone links to on purpose and `/blog/2` would
 * collide with a category called "2".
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

  return (
    <>
      <Section spacing="tight">
        <SectionHeading heading={index('title')} intro={index('lead')} level={1} />
        {topics.length ? (
          <nav aria-label={index('allCategories')} className="flex flex-wrap gap-2">
            <Badge tone="accent">{index('allCategories')}</Badge>
            {topics.map((topic) => (
              <a key={String(topic.id)} href={localePath(`/blog/${String(topic.slug)}`, loc)}>
                <Badge className="hover:border-accent">{String(topic.name ?? '')}</Badge>
              </a>
            ))}
          </nav>
        ) : null}
      </Section>

      {cards.length ? (
        <PostList posts={cards} locale={loc} labels={labels} />
      ) : (
        <Section>
          <p className="text-ink-body">{index('empty')}</p>
        </Section>
      )}

      {posts.totalPages > 1 ? (
        <Section spacing="tight">
          <nav
            aria-label={index('page', { page, total: posts.totalPages })}
            className="flex items-center justify-between border-t border-border pt-6 text-sm"
          >
            {posts.hasPrevPage ? (
              <a
                href={pageHref(loc, page - 1)}
                rel="prev"
                className="text-accent-text underline underline-offset-4"
              >
                {index('newer')}
              </a>
            ) : (
              <span />
            )}
            <span className="text-ink-body">
              {index('page', { page, total: posts.totalPages })}
            </span>
            {posts.hasNextPage ? (
              <a
                href={pageHref(loc, page + 1)}
                rel="next"
                className="text-accent-text underline underline-offset-4"
              >
                {index('older')}
              </a>
            ) : (
              <span />
            )}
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
