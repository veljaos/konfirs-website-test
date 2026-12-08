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
          <li key={post.id} className="flex flex-col">
            {post.cover?.url ? (
              <a
                href={localePath(`/blog/${post.slug}`, locale)}
                className="relative mb-4 block aspect-[16/10] overflow-hidden rounded-[var(--radius)] border border-border"
              >
                <Image
                  src={post.cover.url}
                  alt={post.cover.alt ?? ''}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover"
                />
              </a>
            ) : null}
            <p className="text-xs uppercase tracking-wide text-ink-body">
              {[post.categoryName, post.publishedAt ? formatDate(post.publishedAt, locale) : null]
                .filter(Boolean)
                .join(' · ')}
            </p>
            <CardTitle level={heading ? 3 : 2} className="mt-2 text-lg">
              <a href={localePath(`/blog/${post.slug}`, locale)} className="hover:text-accent-text">
                {post.title}
              </a>
            </CardTitle>
            {post.excerpt ? <p className="mt-2 text-sm text-ink-body">{post.excerpt}</p> : null}
            <p className="mt-3 text-xs text-ink-body">
              {[
                post.authorName,
                post.readingMinutes ? labels.readingTime(post.readingMinutes) : null,
                post.validityNote,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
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
