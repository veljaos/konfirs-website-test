import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Calculator, FileText } from 'lucide-react';
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical';
import { AuthorBox, type AuthorLike } from '@/components/blog/author-box';
import { CrossSiteLinks, type CrossSiteLink } from '@/components/blog/cross-site-links';
import { PostCta, isPostCtaKind } from '@/components/blog/post-cta';
import { SeriesNav } from '@/components/blog/series-nav';
import { ValidityBanner } from '@/components/blog/validity-banner';
import { Prose } from '@/components/content/prose';
import { TableOfContents } from '@/components/content/table-of-contents';
import { Faq } from '@/components/sections/faq';
import { PostList, type PostCard } from '@/components/sections/post-list';
import { Section, SectionHeading } from '@/components/sections/section';
import { JsonLdScript } from '@/components/seo/json-ld';
import { Badge } from '@/components/ui/badge';
import { mentionedIn } from '@/lib/blog/mentions';
import { tableOfContents } from '@/lib/blog/toc';
import { formatDate, isoDate } from '@/lib/i18n/format';
import { isLocale, type Locale, type Script } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { payloadClient } from '@/lib/payload/client';
import { publicRichText } from '@/lib/blocks/placeholders';
import { docBySlug, listPosts, postBySlug, previewing } from '@/lib/payload/queries';
import { needsTableOfContents, readingMinutes } from '@/lib/reading-time';
import { articleJsonLd, faqJsonLd, type PersonLike } from '@/lib/seo/json-ld';
import { serves } from '@/lib/routes';
import { languageTag, pageMetadata, pageUrl, shareImage } from '@/lib/seo/metadata';
import { changedAt } from '@/lib/seo/changed';
import { yearOf } from '@/lib/seo/words';
import { calendarDay } from '@/lib/time/day';
import { servicePage } from '@/lib/links/neighbours';
import { Trail } from '@/components/content/trail';
import { movedOrNotFound } from '@/lib/redirects';
import { isSiteKey, siteOrigin, type SiteKey } from '@/lib/site';
import { blogContext, toCards } from '../_lib';
import { Related } from '@/components/content/related-pages';
import { chosenRelated } from '@/lib/search/related';

export const revalidate = 300;

type Row = Record<string, unknown>;

/**
 * One address, two kinds of page: `/blog/porez-na-dobit` is an article and
 * `/blog/porezi` is a topic. The brief asks for both at this depth, so the
 * slug is resolved as a category first and as a post second. A category wins
 * because there are a handful of them and they are linked from the index: an
 * article may not take a name a topic already has, which the admin's
 * uniqueness hook cannot know, so it is written down here.
 */
export default async function PostOrCategory({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale, slug } = await params;
  const query = await searchParams;
  const context = await blogContext(site, locale);
  const { locale: loc, script, site: key, index, labels } = context;

  const category = await docBySlug('categories', slug, loc, key);
  if (category) {
    const page = Math.max(
      1,
      Number(Array.isArray(query.strana) ? query.strana[0] : query.strana) || 1,
    );
    const posts = await listPosts({
      site: key,
      locale: loc,
      categorySlug: slug,
      limit: 12,
      page,
    });
    const topic = applyScript(category, loc, script) as Row;
    const cards = toCards(posts.docs, loc, script);

    return (
      <>
        <Trail
          site={key}
          locale={loc}
          path={`/blog/${slug}`}
          title={index('categoryTitle', { name: String(topic.name ?? '') })}
        />
        <Section spacing="tight">
          <SectionHeading
            heading={index('categoryTitle', { name: String(topic.name ?? '') })}
            intro={typeof topic.description === 'string' ? topic.description : null}
            level={1}
          />
          <p className="text-sm text-ink-body">
            {index('page', { page, total: Math.max(1, posts.totalPages) })}
          </p>
        </Section>
        {cards.length ? (
          <PostList posts={cards} locale={loc} labels={labels} />
        ) : (
          <Section>
            <p className="text-ink-body">{index('empty')}</p>
          </Section>
        )}
      </>
    );
  }

  const found = await postBySlug(key, slug, loc);
  if (!found) return movedOrNotFound(key, loc, `/blog/${slug}`);

  const post = applyScript(found, loc, script) as Row;
  const picked = chosenRelated(post as unknown as Record<string, unknown>, key).length > 0;
  const subject = `${String(post.title ?? '')} ${String(post.excerpt ?? '')}`;
  const t = await getTranslations('blog');
  const cta = await getTranslations('postCta');
  const common = await getTranslations('common');

  // An answer is signed in an advisory capacity: the answer title, and no
  // licence number under it. See src/lib/people.ts and the post's signedAs.
  const author = asAuthor(post.author, post.signedAs === 'answer');
  const reviewer = asAuthor(post.reviewer);
  const categoryRow = asRow(post.category);
  const cover = asRow(post.cover);
  const series = asRow(post.series);
  const body =
    publicRichText(post.body as SerializedEditorState | undefined, await previewing()) ?? undefined;
  const faq = asArray(post.faq).map((item) => ({
    question: String((item as Row).question ?? ''),
    answer: String((item as Row).answer ?? ''),
  }));
  const crossLinks: CrossSiteLink[] = asArray(post.crossSiteLinks).map((item) => {
    const row = item as Row;
    return {
      site: String(row.site ?? ''),
      url: String(row.url ?? ''),
      label: String(row.label ?? ''),
    };
  });

  const minutes = readingMinutes(body);
  const toc = needsTableOfContents(body) ? tableOfContents(body) : [];

  // What the article sends the reader to next: the calculators and the
  // documents it links to, read out of its own text.
  const mentions = await mentionedIn(await payloadClient(), body, { site: key, locale: loc });

  const [related, service, seriesPosts] = await Promise.all([
    relatedPosts(post, key, loc, script),
    servicePage({ site: key, locale: loc, text: subject }),
    series?.id
      ? listPosts({ site: key, locale: loc, seriesId: series.id as string | number, limit: 50 })
      : null,
  ]);

  const order = asArray(seriesPosts?.docs).map((item) => item as Row);
  const position = order.findIndex((item) => String(item.slug) === slug);
  const previous = position > 0 ? order[position - 1] : undefined;
  const next = position >= 0 && position < order.length - 1 ? order[position + 1] : undefined;

  const path = `/blog/${slug}`;
  const url = pageUrl(path, key, loc, script);
  const changed = changedAt(found);
  // Said only when it is news: a post corrected on the day it came out has
  // one date.
  const updated =
    changed && calendarDay(changed) > calendarDay(String(post.publishedAt ?? changed))
      ? changed
      : null;

  return (
    <>
      <JsonLdScript
        data={[
          articleJsonLd({
            site: key,
            title: String(post.title ?? ''),
            description: typeof post.excerpt === 'string' ? post.excerpt : null,
            url,
            inLanguage: languageTag(loc, script),
            publishedAt: iso(post.publishedAt),
            updatedAt: iso(changed),
            author: signs(found.author, author),
            reviewer: signs(found.reviewer, reviewer),
            section: categoryRow ? String(categoryRow.name ?? '') : null,
            image: cover?.url
              ? `${siteOrigin(key)}${String(cover.url)}`
              : shareImage(key, String(post.title ?? ''), author?.name),
          }),
          faqJsonLd(faq),
        ]}
      />
      <Trail
        site={key}
        locale={loc}
        path={path}
        title={String(post.title ?? '')}
        between={
          categoryRow
            ? [
                {
                  label: String(categoryRow.name ?? ''),
                  path: `/blog/${String(categoryRow.slug ?? '')}`,
                },
              ]
            : []
        }
      />

      <Section spacing="tight">
        <article className="mx-auto w-full max-w-[72ch]">
          <header>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-body">
              {categoryRow ? (
                <a
                  href={localePath(`/blog/${String(categoryRow.slug ?? '')}`, loc)}
                  className="text-accent-text underline underline-offset-4"
                >
                  {String(categoryRow.name ?? '')}
                </a>
              ) : null}
              {post.publishedAt ? (
                <time dateTime={isoDate(String(post.publishedAt))}>
                  {t('publishedOn', { date: formatDate(String(post.publishedAt), loc) })}
                </time>
              ) : null}
              {updated ? (
                <time dateTime={isoDate(updated)}>
                  {t('updatedOn', { date: formatDate(updated, loc) })}
                </time>
              ) : null}
              {minutes ? <span>{t('readingTime', { minutes })}</span> : null}
            </p>
            <h1 className="mt-3 text-3xl md:text-4xl">{String(post.title ?? '')}</h1>
            {series && typeof post.seriesOrder === 'number' ? (
              <p className="mt-3">
                <Badge tone="accent">
                  {t('seriesPart', {
                    order: post.seriesOrder,
                    series: String(series.title ?? ''),
                  })}
                </Badge>
              </p>
            ) : null}
            <div className="mt-5">
              <ValidityBanner
                note={typeof post.validityNote === 'string' ? post.validityNote : null}
                validFrom={typeof post.validFrom === 'string' ? post.validFrom : null}
                validUntil={typeof post.validUntil === 'string' ? post.validUntil : null}
                labels={{
                  validFor: (year) => t('validFor', { year }),
                  validUntil: (date) => t('validUntil', { date }),
                }}
                locale={loc}
              />
            </div>
          </header>

          {cover?.url ? (
            <Image
              src={String(cover.url)}
              alt={typeof cover.alt === 'string' ? cover.alt : ''}
              width={Number(cover.width ?? 1200)}
              height={Number(cover.height ?? 675)}
              className="mt-8 w-full rounded-[var(--radius-lg)] border border-border object-cover"
              priority
            />
          ) : null}

          {typeof post.tldr === 'string' && post.tldr ? (
            <aside className="mt-8 rounded-[var(--radius-lg)] border-s-4 border-accent bg-accent-soft p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-body">
                {t('tldr')}
              </p>
              <p className="mt-2">{post.tldr}</p>
            </aside>
          ) : null}

          {toc.length ? (
            <TableOfContents entries={toc} label={t('contents')} className="mt-8" />
          ) : null}

          <div className="mt-8">
            <Prose content={body} />
          </div>

          {author ? (
            <AuthorBox
              author={author}
              label={t('author')}
              className="mt-12 border-t border-border pt-8"
            />
          ) : null}
          {reviewer ? (
            <AuthorBox author={reviewer} label={t('reviewedBy')} className="mt-8" />
          ) : null}

          {series && order.length > 1 ? (
            <div className="mt-10">
              <SeriesNav
                previous={
                  previous
                    ? { title: String(previous.title ?? ''), slug: String(previous.slug ?? '') }
                    : null
                }
                next={
                  next ? { title: String(next.title ?? ''), slug: String(next.slug ?? '') } : null
                }
                seriesTitle={String(series.title ?? '')}
                seriesSlug={String(series.slug ?? '')}
                locale={loc}
                labels={{
                  previous: common('previous'),
                  next: common('next'),
                  seeAll: labels.seeAll,
                }}
              />
            </div>
          ) : null}

          {crossLinks.length ? (
            <div className="mt-10 border-t border-border pt-8">
              <CrossSiteLinks links={crossLinks} heading={t('alsoOn')} />
            </div>
          ) : null}
        </article>
      </Section>

      {faq.length ? <Faq heading={t('faq')} items={faq} /> : null}

      {mentions.length ? (
        <Section spacing="tight" tone="sunken">
          <h2 className="font-heading text-ink text-lg font-semibold">{index('mentioned')}</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mentions.map((one) => (
              <li
                key={`${one.kind}-${String(one.id)}`}
                className="border-border bg-surface rounded-[var(--radius-lg)] border p-5"
              >
                <p className="text-accent-text">
                  {one.kind === 'calculators' ? (
                    <Calculator aria-hidden strokeWidth={1.5} className="size-5" />
                  ) : (
                    <FileText aria-hidden strokeWidth={1.5} className="size-5" />
                  )}
                </p>
                <h3 className="font-heading text-ink mt-2 font-semibold">
                  <a
                    href={localePath(
                      `${one.kind === 'calculators' ? '/kalkulatori' : '/dokumenti'}/${one.slug}`,
                      loc,
                    )}
                    className="hover:text-accent-text"
                  >
                    {one.title}
                  </a>
                </h3>
                {(one.answers ?? one.description) ? (
                  <p className="text-ink-body mt-1 line-clamp-2 text-sm">
                    {one.answers ?? one.description}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {/*
       * What goes under a post.
       *
       * Round 7c gave every content type a Povezano field, and what an
       * editor chose wins outright: it replaces the automatic list rather
       * than standing beside it, because two lists of related reading under
       * one post is one list too many. With nothing chosen, the automatic
       * one stays, which is the series and the category.
       */}
      {picked || related.length < 2 ? (
        <Related
          row={post as unknown as Record<string, unknown>}
          site={key}
          locale={loc}
          path={path}
          text={subject}
        />
      ) : (
        <>
          <PostList heading={t('related')} posts={related} locale={loc} labels={labels} />
          {service ? (
            <Section spacing="tight">
              <p className="text-ink-body">
                {t('service')}:{' '}
                <a
                  href={localePath(service.path, loc)}
                  className="text-accent-text underline underline-offset-4"
                >
                  {applyScript(service.title, loc, script)}
                </a>
              </p>
            </Section>
          ) : null}
        </>
      )}

      {isPostCtaKind(post.cta) ? <PostCta kind={post.cta} site={key} locale={loc} t={cta} /> : null}
    </>
  );
}

const iso = (value: unknown): string | null =>
  typeof value === 'string' && value ? new Date(value).toISOString() : null;

/** Who signed, for the search engines: known by the Latin name, shown as it is on the page. */
function signs(row: unknown, shown: AuthorLike | null): PersonLike | null {
  const name = asRow(row)?.name;
  if (!shown || typeof name !== 'string') return null;
  return {
    name,
    shown: shown.name,
    ...(shown.href ? { url: shown.href } : {}),
    title: shown.title ?? null,
    number: shown.licenses?.find((one) => one.number)?.number ?? null,
  };
}

function asRow(value: unknown): Row | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Row) : null;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function asAuthor(value: unknown, asAnswer = false): AuthorLike | null {
  const row = asRow(value);
  if (!row?.name) return null;
  const photo = asRow(row.photo);
  const answerTitle = typeof row.answerTitle === 'string' ? row.answerTitle : null;
  const title = typeof row.title === 'string' ? row.title : null;
  return {
    name: String(row.name),
    href: typeof row.slug === 'string' ? `${siteOrigin('www')}/autori/${row.slug}` : null,
    title: asAnswer ? (answerTitle ?? title) : title,
    bio: typeof row.bio === 'string' ? row.bio : null,
    photo: photo ? { url: photo.url as string | null, alt: photo.alt as string | null } : null,
    licenses: (asAnswer ? [] : asArray(row.licenses)).map((item) => {
      const licence = item as Row;
      return {
        label: String(licence.label ?? licence.name ?? ''),
        number: typeof licence.number === 'string' ? licence.number : null,
      };
    }),
  };
}

/**
 * The posts an editor chose, then the rest of the category to fill the row.
 * Never the same post twice, and never this one.
 */
async function relatedPosts(
  post: Row,
  site: SiteKey,
  locale: Locale,
  script: Script,
): Promise<PostCard[]> {
  const chosen = asArray(post.relatedPosts)
    .map((item) => asRow(item))
    .filter((row): row is Row => !!row);

  const category = asRow(post.category);
  const fill =
    chosen.length >= 3 || !category?.slug
      ? { docs: [] as unknown[] }
      : await listPosts({ site, locale, categorySlug: String(category.slug), limit: 6 });

  const seen = new Set<string>([String(post.slug)]);
  const out: Row[] = [];
  for (const row of [...chosen, ...(fill.docs as Row[])]) {
    const slug = String(row.slug ?? '');
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    out.push(row);
    if (out.length === 3) break;
  }
  return toCards(out, locale, script);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}): Promise<Metadata> {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'blog')) return {};

  const category = await docBySlug('categories', slug, locale, site);
  if (category) {
    const index = await getTranslations({ locale, namespace: 'blogIndex' });
    return pageMetadata({
      site,
      locale,
      path: `/blog/${slug}`,
      title: index('categoryTitle', { name: String(category.name ?? '') }),
      description: typeof category.description === 'string' ? category.description : null,
      seo: category.seo as Record<string, unknown> | undefined,
    });
  }

  const post = await postBySlug(site, slug, locale);
  if (!post) return {};
  const cover = asRow(post.cover);

  return pageMetadata({
    site,
    locale,
    path: `/blog/${slug}`,
    title: String(post.title ?? ''),
    description: typeof post.excerpt === 'string' ? post.excerpt : null,
    seo: post.seo as Record<string, unknown> | undefined,
    imageUrl: cover?.url ? String(cover.url) : null,
    type: 'article',
    publishedAt: iso(post.publishedAt),
    updatedAt: iso(changedAt(post)),
    year: yearOf(post),
    author: String(asRow(post.author)?.name ?? '') || null,
  });
}
