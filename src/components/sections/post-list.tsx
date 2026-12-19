import { ArrowRight } from 'lucide-react';
import { PostBento, type Topic } from '@/components/blog/post-bento';
import { PostCard, type PostCardData, type PostCardLabels } from '@/components/blog/post-card';
import { Section, SectionHeading } from './section';
import type { Locale } from '@/lib/i18n/locales';

/** One post, as every list of posts draws it. */
export type { PostCardData as PostCard } from '@/components/blog/post-card';

export interface PostListProps {
  variant?: 'latest' | 'featured' | 'series' | null;
  /**
   * How the list is drawn.
   *
   * `cards` is the blog index and every other listing: a grid of equal
   * cards. `bento` is a marketing page, where three equal cards under a
   * heading read as a list a visitor skips.
   */
  layout?: 'cards' | 'bento' | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  posts: PostCardData[];
  locale: Locale;
  labels: PostCardLabels & {
    seeAll: string;
    /** The bento's last tile: "Sve teme". Only that layout reads it. */
    allTopics?: string;
  };
  /** The categories, for the bento's last tile. */
  topics?: Topic[];
  seeAllHref?: string | null;
  anchor?: string | null;
}

export function PostList({
  layout,
  eyebrow,
  heading,
  intro,
  posts,
  topics,
  locale,
  labels,
  seeAllHref,
  anchor,
}: PostListProps) {
  if (!posts.length) return null;
  const bento = layout === 'bento';

  return (
    <Section anchor={anchor}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
        {seeAllHref && heading && !bento ? (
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
      <div className="mt-10">
        {bento ? (
          <PostBento
            posts={posts}
            topics={topics ?? []}
            locale={locale}
            labels={{ ...labels, allTopics: labels.allTopics ?? labels.seeAll }}
            allTopicsHref={seeAllHref ?? '/blog'}
          />
        ) : (
          <ul className="grid list-none gap-6 p-0 md:grid-cols-3 lg:gap-8">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                locale={locale}
                labels={labels}
                level={heading ? 3 : 2}
              />
            ))}
          </ul>
        )}
      </div>

      {/* On a phone the heading row has no room for it, so it stays under
          the cards, which is where a thumb ends up anyway. The bento ends
          with the topics tile, which is the same way in. */}
      {seeAllHref && !bento ? (
        <p className={heading ? 'mt-8 md:hidden' : 'mt-8'}>
          <a href={seeAllHref} className="text-accent-text underline underline-offset-4">
            {labels.seeAll}
          </a>
        </p>
      ) : null}
    </Section>
  );
}
