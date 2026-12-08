import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Prose } from '@/components/content/prose';
import { PostList } from '@/components/sections/post-list';
import { Section, SectionHeading } from '@/components/sections/section';
import { isLocale } from '@/lib/i18n/locales';
import { applyScript } from '@/lib/i18n/script';
import { docBySlug, listPosts } from '@/lib/payload/queries';
import { serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';
import { blogContext, toCards } from '../../_lib';

export const revalidate = 300;

/**
 * A series, read in order. The list is not paginated: a series that needs
 * paging is two series.
 */
export default async function SeriesPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}) {
  const { site, locale, slug } = await params;
  const { locale: loc, script, site: key, index, labels } = await blogContext(site, locale);

  const found = await docBySlug('series', slug, loc, key);
  if (!found) notFound();

  const series = applyScript(found, loc, script) as Record<string, unknown>;
  const posts = await listPosts({ site: key, locale: loc, seriesId: found.id, limit: 50 });
  const cards = toCards(posts.docs, loc, script);

  return (
    <>
      <Section spacing="tight">
        <SectionHeading
          heading={index('seriesTitle', { name: String(series.title ?? '') })}
          intro={index('seriesLead', { count: cards.length })}
          level={1}
        />
        {series.description ? (
          <div className="measure">
            <Prose content={series.description as never} anchors={false} />
          </div>
        ) : null}
      </Section>

      {cards.length ? (
        <PostList variant="series" posts={cards} locale={loc} labels={labels} />
      ) : (
        <Section>
          <p className="text-ink-body">{index('empty')}</p>
        </Section>
      )}
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}): Promise<Metadata> {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'blog')) return {};
  const series = await docBySlug('series', slug, locale, site);
  if (!series) return {};
  const index = await getTranslations({ locale, namespace: 'blogIndex' });

  return pageMetadata({
    site,
    locale,
    path: `/blog/serija/${slug}`,
    title: index('seriesTitle', { name: String(series.title ?? '') }),
  });
}
