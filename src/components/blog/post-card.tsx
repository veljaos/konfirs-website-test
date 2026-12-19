import * as React from 'react';
import Image from 'next/image';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CategoryCover } from '@/components/sections/category-cover';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import type { MediaLike } from '@/components/sections/types';

/**
 * One post, everywhere a list of posts is drawn.
 *
 * Veljko's reference in round 7b: a picture, then the date with a calendar
 * beside it on the left and the category on the right, then the title, two
 * lines of the excerpt, and a footer with the author and an arrow. The
 * whole card is the link, so there is nothing to aim at: a reader taps the
 * card, not the two words of its title.
 *
 * That last part is why nothing inside is a link of its own. An anchor
 * inside an anchor is not markup a browser will render as written, and a
 * card with three links in it is three tab stops for one destination.
 */
export interface PostCardData {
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

export interface PostCardLabels {
  readingTime: (minutes: number) => string;
  validFor: (year: number) => string;
  validPast: (year: number) => string;
}

export function PostCard({
  post,
  locale,
  labels,
  level = 3,
  sizes = '(min-width: 768px) 33vw, 100vw',
  className,
}: {
  post: PostCardData;
  locale: Locale;
  labels: PostCardLabels;
  level?: 2 | 3;
  sizes?: string;
  className?: string;
}) {
  const Title = level === 2 ? 'h2' : 'h3';
  return (
    <li className={cn('flex', className)}>
      <a
        href={localePath(`/blog/${post.slug}`, locale)}
        className="border-border bg-surface depth-rest depth-hover hover:bg-surface-raised group flex w-full flex-col overflow-hidden rounded-xl border no-underline transition-[box-shadow,background-color]"
      >
        <span className="relative block aspect-[16/10] overflow-hidden">
          {post.cover?.url ? (
            <Image
              src={post.cover.url}
              alt={post.cover.alt ?? ''}
              fill
              sizes={sizes}
              className="object-cover"
            />
          ) : (
            // No picture: a drawing taken from the category, so a card
            // without one is still a card rather than a flat colour block
            // that reads as a missing image. Never a photograph of people.
            <CategoryCover category={post.categoryName} className="h-full w-full" />
          )}
        </span>

        <span className="flex flex-1 flex-col p-5">
          <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            {post.publishedAt ? (
              <span className="text-ink-muted inline-flex items-center gap-1.5 text-sm">
                <CalendarDays aria-hidden strokeWidth={1.5} className="size-4 shrink-0" />
                {formatDate(post.publishedAt, locale)}
              </span>
            ) : (
              <span />
            )}
            <span className="inline-flex items-center gap-2">
              <ValidityBadge validity={post.validity} labels={labels} />
              {post.categoryName ? <Badge tone="neutral">{post.categoryName}</Badge> : null}
            </span>
          </span>

          <Title className="text-ink group-hover:text-accent-text mt-3 text-lg font-semibold">
            {post.title}
          </Title>

          {post.excerpt ? (
            <span className="text-ink-body mt-2 line-clamp-2 text-sm">{post.excerpt}</span>
          ) : null}

          <span className="mt-auto flex items-center justify-between gap-3 pt-5">
            <span className="text-ink-body text-sm">
              {[
                post.authorName,
                post.readingMinutes ? labels.readingTime(post.readingMinutes) : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>
            <span
              aria-hidden
              className="border-border-control text-ink group-hover:bg-ink group-hover:text-surface inline-flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors"
            >
              <ArrowUpRight strokeWidth={1.5} className="size-4" />
            </span>
          </span>
        </span>
      </a>
    </li>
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
export function ValidityBadge({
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
