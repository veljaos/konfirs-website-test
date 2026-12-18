import { ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CardTitle } from './card-title';
import { CategoryCover } from './category-cover';
import Image from 'next/image';
import { Section, SectionHeading } from './section';
import { formatDate } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import type { MediaLike } from './types';

export interface PostCard {
  id: string | number;
  title: string;
  slug: string;
  excerpt?: string | null;
  publishedAt?: string | null;
  readingMinutes?: number | null;
  cover?: MediaLike | null;
  categoryName?: string | null;
  authorName?: string | null;
  validityNote?: string | null;
  validity?: { year: number; past: boolean } | null;
}

export interface PostListProps {
  variant?: 'latest' | 'featured' | 'series' | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  posts: PostCard[];
  locale: Locale;
  labels: {
    readingTime: (minutes: number) => string;
    seeAll: string;
    validFor: (year: number) => string;
    validPast: (year: number) => string;
  };
  seeAllHref?: string | null;
  anchor?: string | null;
}

export function PostList({
  eyebrow,
  heading,
  intro,
  posts,
  locale,
  labels,
  seeAllHref,
  anchor,
}: PostListProps) {
  if (!posts.length) return null;

  return (
    <Section anchor={anchor}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
        {seeAllHref && heading ? (
          <a
            href={seeAllHref}
            className="text-accent-text hidden shrink-0 items-center gap-1 font-medium underline-offset-4 hover:underline md:inline-flex"
          >
            {labels.seeAll}
            <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
          </a>
        ) : null}
      </div>
      {/* The intro sat straight on top of the first card: a heading and the
          thing it introduces take a step of the spacing scale between them,
          like every other list on the site. */}
      <ul className="mt-10 grid gap-8 md:grid-cols-3">
        {posts.map((post) => (
          <li
            key={post.id}
            className="border-border bg-surface flex flex-col overflow-hidden rounded-[var(--radius)] border transition-shadow duration-[var(--duration-touch)] hover:shadow-[var(--shadow-card)]"
          >
            <a
              href={localePath(`/blog/${post.slug}`, locale)}
              className="relative block aspect-[16/10] overflow-hidden"
              aria-hidden={!post.cover?.url}
              tabIndex={post.cover?.url ? undefined : -1}
            >
              {post.cover?.url ? (
                <Image
                  src={post.cover.url}
                  alt={post.cover.alt ?? ''}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover"
                />
              ) : (
                // No picture: a drawing taken from the category, so a card
                // without one is still a card rather than a flat colour
                // block that reads as a missing image.
                <CategoryCover category={post.categoryName} className="h-full w-full" />
              )}
            </a>

            <div className="flex flex-1 flex-col p-5">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-ink-body text-xs tracking-wide uppercase">
                  {[
                    post.categoryName,
                    post.publishedAt ? formatDate(post.publishedAt, locale) : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
                <ValidityBadge validity={post.validity} labels={labels} />
              </p>
              <CardTitle level={heading ? 3 : 2} className="mt-2 text-lg">
                <a
                  href={localePath(`/blog/${post.slug}`, locale)}
                  className="hover:text-accent-text"
                >
                  {post.title}
                </a>
              </CardTitle>
              {post.excerpt ? (
                <p className="text-ink-body mt-2 line-clamp-2 text-sm">{post.excerpt}</p>
              ) : null}
              <p className="text-ink-body mt-auto pt-3 text-xs">
                {[
                  post.authorName,
                  post.readingMinutes ? labels.readingTime(post.readingMinutes) : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {/* On a phone the heading row has no room for it, so it stays under
          the cards, which is where a thumb ends up anyway. */}
      {seeAllHref ? (
        <p className={heading ? 'mt-8 md:hidden' : 'mt-8'}>
          <a href={seeAllHref} className="text-accent-text underline underline-offset-4">
            {labels.seeAll}
          </a>
        </p>
      ) : null}
    </Section>
  );
}

/**
 * The year a post is written for.
 *
 * A post with no period carries no badge: a text about how a deadline is
 * calculated does not go out of date, and a badge on every card is a badge
 * nobody reads. One whose period has run out says "Važilo za", in the
 * warning tint, because that is the one a reader has to notice.
 */
function ValidityBadge({
  validity,
  labels,
}: {
  validity?: { year: number; past: boolean } | null;
  labels: { validFor: (year: number) => string; validPast: (year: number) => string };
}) {
  if (!validity) return null;
  return (
    <Badge tone={validity.past ? 'warning' : 'neutral'}>
      {validity.past ? labels.validPast(validity.year) : labels.validFor(validity.year)}
    </Badge>
  );
}
