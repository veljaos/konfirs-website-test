import { CardTitle } from './card-title';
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
}

export interface PostListProps {
  variant?: 'latest' | 'featured' | 'series' | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  posts: PostCard[];
  locale: Locale;
  labels: { readingTime: (minutes: number) => string; seeAll: string };
  seeAllHref?: string | null;
  anchor?: string | null;
}

/**
 * A field of colour for a card with no picture.
 *
 * Taken from the category's own name, so the same category is the same
 * colour on every page and two cards beside each other are never the same
 * unless they belong together. The hue is all that varies: the lightness and
 * the saturation are fixed, so every tint sits behind the ink at the same
 * contrast.
 */
function categoryTint(name?: string | null): string {
  const text = (name ?? '').trim();
  if (!text) return 'var(--color-surface-sunken)';
  let hash = 0;
  for (const character of text) hash = (hash * 31 + character.codePointAt(0)!) % 360;
  return `hsl(${String(hash)} 38% 92%)`;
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
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
      <ul className="grid gap-8 md:grid-cols-3">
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
                // No picture: a field of colour taken from the category, so
                // a card without one is still a card rather than a paragraph.
                <span
                  className="flex h-full w-full items-end p-4"
                  style={{ background: categoryTint(post.categoryName) }}
                >
                  <span className="text-ink text-small font-medium opacity-70">
                    {post.categoryName ?? ''}
                  </span>
                </span>
              )}
            </a>

            <div className="flex flex-1 flex-col p-5">
              <p className="text-ink-body text-xs tracking-wide uppercase">
                {[post.categoryName, post.publishedAt ? formatDate(post.publishedAt, locale) : null]
                  .filter(Boolean)
                  .join(' · ')}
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
                  post.validityNote,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {seeAllHref ? (
        <p className="mt-8">
          <a href={seeAllHref} className="text-accent-text underline underline-offset-4">
            {labels.seeAll}
          </a>
        </p>
      ) : null}
    </Section>
  );
}
