import * as React from 'react';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CategoryCover } from '@/components/sections/category-cover';
import { cn } from '@/lib/cn';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import type { PostCardData, PostCardLabels } from './post-card';

/**
 * The blog, on a marketing page.
 *
 * Three cards of equal size under a heading is a list, and a list of three
 * is what a reader skips. Veljko's reference in round 7b is a bento: one
 * tall card with a picture and the title over it, one wide one, one dark
 * card that is text alone, and one that offers the topics. Nothing is the
 * same size as anything beside it, so the eye has somewhere to start.
 *
 * It takes the posts it is given, in order, and draws as many tiles as it
 * has: with two posts there is no dark card, with one there is only the
 * tall one. The topics tile is always last and always there.
 */
export interface Topic {
  name: string;
  href: string;
}

export function PostBento({
  posts,
  topics,
  locale,
  labels,
  allTopicsHref,
}: {
  posts: PostCardData[];
  topics: Topic[];
  locale: Locale;
  labels: PostCardLabels & { allTopics: string };
  allTopicsHref: string;
}) {
  const [lead, second, third] = posts;
  if (!lead) return null;

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:grid-rows-2">
      {/* The lead: a picture, full height, with the title over it. */}
      <PictureTile
        post={lead}
        locale={locale}
        className="md:row-span-2"
        sizes="(min-width: 768px) 33vw, 100vw"
        big
      />

      {second ? (
        <PictureTile post={second} locale={locale} sizes="(min-width: 768px) 33vw, 100vw" />
      ) : null}

      {/* The dark card: no picture, so the words are the picture. */}
      {third ? <TextTile post={third} locale={locale} className="md:row-span-2" /> : null}

      {/* The topics, ending with the way into all of them. */}
      <a
        href={allTopicsHref}
        className="bg-accent text-accent-ink group flex flex-col justify-between gap-6 rounded-xl p-6 no-underline"
      >
        <span className="flex flex-wrap gap-2">
          {topics.slice(0, 7).map((topic) => (
            <span
              key={topic.href}
              // White on the accent, not a translucent white: at fifteen
              // per cent the chip is still green behind white letters and
              // the contrast is 3.4 to 1, which axe is right to refuse.
              className="text-ink rounded-full bg-white px-3 py-1.5 text-sm whitespace-nowrap"
            >
              {topic.name}
            </span>
          ))}
        </span>
        <span className="flex items-center justify-between gap-3">
          <span className="text-lg font-medium">{labels.allTopics}</span>
          <span
            aria-hidden
            className="bg-accent-ink text-accent inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-transform group-hover:translate-x-0.5"
          >
            <ArrowRight strokeWidth={1.5} className="size-5" />
          </span>
        </span>
      </a>
    </div>
  );
}

/** A tile that is a picture with the title written over it. */
function PictureTile({
  post,
  locale,
  className,
  sizes,
  big,
}: {
  post: PostCardData;
  locale: Locale;
  className?: string;
  sizes: string;
  big?: boolean;
}) {
  return (
    <a
      href={localePath(`/blog/${post.slug}`, locale)}
      className={cn(
        'group relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-xl no-underline',
        className,
      )}
    >
      {post.cover?.url ? (
        <Image
          src={post.cover.url}
          alt={post.cover.alt ?? ''}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <CategoryCover category={post.categoryName} className="absolute inset-0 h-full w-full" />
      )}
      {/* The words sit on the picture, so the picture is darkened under
          them rather than the words being given a box of their own. */}
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 to-transparent"
      />
      <span className="relative flex flex-col gap-3 p-6">
        {post.categoryName ? (
          <span className="inline-flex w-fit rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-black">
            {post.categoryName}
          </span>
        ) : null}
        <span
          className={cn(
            'font-heading text-white',
            big ? 'text-2xl font-semibold' : 'text-xl font-semibold',
          )}
        >
          {post.title}
        </span>
      </span>
    </a>
  );
}

/** A tile that is text on a dark ground, with the arrow in the corner. */
function TextTile({
  post,
  locale,
  className,
}: {
  post: PostCardData;
  locale: Locale;
  className?: string;
}) {
  return (
    <a
      href={localePath(`/blog/${post.slug}`, locale)}
      className={cn(
        'group bg-ink text-surface relative flex min-h-[260px] flex-col gap-4 rounded-xl p-6 no-underline',
        className,
      )}
    >
      {post.categoryName ? (
        <span className="inline-flex w-fit rounded-full border border-white/25 px-3 py-1 text-xs font-medium">
          {post.categoryName}
        </span>
      ) : null}
      <span className="font-heading pe-12 text-2xl font-semibold">{post.title}</span>
      {post.excerpt ? (
        <span className="line-clamp-5 text-sm text-white/75">{post.excerpt}</span>
      ) : null}
      <span
        aria-hidden
        className="bg-surface text-ink absolute end-6 top-6 inline-flex size-10 items-center justify-center rounded-full transition-transform group-hover:translate-x-0.5"
      >
        <ArrowUpRight strokeWidth={1.5} className="size-5" />
      </span>
    </a>
  );
}
