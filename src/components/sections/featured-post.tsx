import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/cn';
import { Section } from './section';
import { formatDate } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { CategoryCover } from './category-cover';
import type { PostCard } from './post-list';

/**
 * The newest post, given the room the rest of the grid does not have.
 *
 * An index that is twelve identical cards gives a reader nothing to start
 * with. One post across the width, with its picture and its first two
 * sentences, says what the blog is about before anybody reads a title.
 */
export function FeaturedPost({
  post,
  locale,
  label,
  readLabel,
  readingTime,
  validFor,
  validPast,
  closeAbove = false,
}: {
  post: PostCard;
  locale: Locale;
  /** "Izdvojeno", in the reader's language. */
  label: string;
  /** "Pročitajte", for the link under the lead. */
  readLabel: string;
  readingTime: (minutes: number) => string;
  /** "Važi za 2027.", for a post that carries a period. */
  validFor?: (year: number) => string;
  /** "Važilo za 2026.", for one whose period has run out. */
  validPast?: (year: number) => string;
  /**
   * True on the blog index, where the filters sit straight above: the card
   * belongs to the row of filters it was narrowed by, so the space between
   * them is the space inside a group, not between two bands.
   */
  closeAbove?: boolean;
}) {
  const href = localePath(`/blog/${post.slug}`, locale);

  return (
    <Section spacing="tight" className={closeAbove ? 'pt-0' : undefined}>
      {/*
       * Two columns, always. It used to be one without a picture, because an
       * empty grey rectangle the height of a photograph is a missing
       * photograph rather than a design. A post with no cover now carries a
       * drawing taken from its category, so there is something to put there.
       */}
      <article
        className={cn(
          'border-border bg-surface grid overflow-hidden rounded-[var(--radius-lg)] border',
          'md:grid-cols-2',
        )}
      >
        {/*
         * With a picture this is a second way into the article, and the
         * picture is its name. Without one it is an empty rectangle, and an
         * empty rectangle that is a link is a link with no text, which a
         * screen reader reads out as the address. So it is only a link when
         * there is something in it.
         */}
        {post.cover?.url ? (
          <Link href={href} className="relative block aspect-[16/10] md:aspect-auto" tabIndex={-1}>
            <Image
              src={post.cover.url}
              alt={post.cover.alt ?? ''}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
              priority
            />
          </Link>
        ) : (
          <div className="relative aspect-[16/10] md:aspect-auto">
            <CategoryCover
              category={post.categoryName}
              className="absolute inset-0 h-full w-full"
            />
          </div>
        )}

        <div className="flex flex-col gap-3 p-6 md:p-10">
          <p className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">{label}</Badge>
            {post.categoryName ? <Badge>{post.categoryName}</Badge> : null}
            {post.validity && validFor && validPast ? (
              <Badge tone={post.validity.past ? 'warning' : 'neutral'}>
                {post.validity.past ? validPast(post.validity.year) : validFor(post.validity.year)}
              </Badge>
            ) : null}
          </p>
          <h2 className="font-heading text-h3 text-ink font-semibold">
            <Link href={href} className="hover:text-accent-text">
              {post.title}
            </Link>
          </h2>
          {post.excerpt ? (
            <p className="text-ink-body line-clamp-3 text-base">{post.excerpt}</p>
          ) : null}
          <p className="text-ink-muted mt-auto pt-2 text-sm">
            {[
              post.authorName,
              post.publishedAt ? formatDate(post.publishedAt, locale) : null,
              post.readingMinutes ? readingTime(post.readingMinutes) : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <p>
            <Link
              href={href}
              className="text-accent-text inline-flex items-center gap-1 font-medium hover:underline"
            >
              {readLabel}
              <span className="sr-only"> {post.title}</span>
              <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
            </Link>
          </p>
        </div>
      </article>
    </Section>
  );
}
