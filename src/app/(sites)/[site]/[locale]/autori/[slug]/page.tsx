import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { getTranslations } from 'next-intl/server';
import { Trail } from '@/components/content/trail';
import { Asset } from '@/components/media/asset';
import { PostList } from '@/components/sections/post-list';
import { Section } from '@/components/sections/section';
import { JsonLdScript } from '@/components/seo/json-ld';
import { publicText } from '@/lib/blocks/placeholders';
import { keepToLanguage } from '@/lib/i18n/available';
import { isLocale, type Locale } from '@/lib/i18n/locales';
import { PORTRAITS, byName } from '@/lib/people';
import { payloadClient } from '@/lib/payload/client';
import { listByCollection, previewing } from '@/lib/payload/queries';
import { movedOrNotFound } from '@/lib/redirects';
import { forReader } from '@/lib/request-context';
import { requireRoute } from '@/lib/routes';
import { node, personJsonLd } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey, siteOrigin } from '@/lib/site';
import { blogContext, toCards } from '../../blog/_lib';

export const revalidate = 300;

const person = cache(async (slug: string, locale: Locale) => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'authors',
    where: { slug: { equals: slug } },
    locale,
    depth: 1,
    limit: 1,
    overrideAccess: true,
  });
  return docs[0] ?? null;
});

/**
 * One person: who they are, what they passed, and what they signed.
 *
 * It is where a signature leads to. The card on "O nama" is short on
 * purpose and the same length for everybody, so the list of titles and
 * exams is here and not there.
 */
export default async function AuthorPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}) {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'autori');
  const path = `/autori/${slug}`;
  await keepToLanguage(site, locale, path);

  const found = await person(slug, locale);
  if (!found) return movedOrNotFound(site, locale, path);
  const author = await forReader(found, locale);
  const preview = await previewing();
  const t = await getTranslations('about');
  const blog = await getTranslations('blog');
  const context = await blogContext(site, locale);

  const bio = publicText(author.bio, preview);
  const title = publicText(author.title, preview);
  const photo = typeof author.photo === 'object' ? author.photo : null;
  const drawn = PORTRAITS[byName(found.name)];
  const exams = author.qualifications ?? [];
  const licences = author.licenses ?? [];
  // Articles are in Serbian only, so an English page has no list of them.
  const texts =
    locale === 'sr'
      ? await listByCollection('posts', {
          locale,
          where: {
            and: [
              { author: { equals: found.id } },
              { publishedAt: { less_than_equal: new Date().toISOString() } },
              { site: { equals: site } },
            ],
          },
          sort: '-publishedAt',
          limit: 6,
        })
      : { docs: [] };

  return (
    <>
      <JsonLdScript
        data={[
          node(
            personJsonLd({
              name: found.name,
              shown: author.name,
              title,
              number: licences.find((one) => one.number)?.number ?? null,
              url: `${siteOrigin('www')}${path}`,
            }),
          ),
        ]}
      />
      <Trail site={site} locale={locale} path={path} title={author.name} />
      <Section spacing="tight">
        <div className="grid items-start gap-8 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-12">
          <div className="border-border mx-auto flex aspect-[3/4] w-full max-w-64 items-center justify-center overflow-hidden rounded-[var(--radius-lg)] border bg-white">
            {photo?.url ? (
              <Image
                src={photo.url}
                alt={photo.alt ?? author.name}
                width={photo.width ?? 600}
                height={photo.height ?? 800}
                sizes="16rem"
                className="h-full w-full object-cover"
              />
            ) : drawn ? (
              <Asset code={drawn} className="h-full object-cover" />
            ) : null}
          </div>
          <div className="min-w-0">
            <h1 className="font-heading text-h1 m-0">{author.name}</h1>
            {title ? <p className="text-ink-body mt-2 text-lg">{title}</p> : null}
            {bio ? <p className="measure mt-6">{bio}</p> : null}

            {exams.length ? (
              <>
                <h2 className="font-heading mt-10 text-xl">{t('qualifications')}</h2>
                <ul className="border-border mt-3 list-none border-t p-0">
                  {exams.map((one) => (
                    <li key={one.id} className="border-border border-b py-3">
                      <span className="text-ink block font-medium">{one.name}</span>
                      {one.issuer || one.year ? (
                        <span className="text-small text-ink-body block">
                          {[one.issuer, one.year ? t('year', { year: String(one.year) }) : null]
                            .filter(Boolean)
                            .join(', ')}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            {licences.length ? (
              <>
                <h2 className="font-heading mt-10 text-xl">{t('memberships')}</h2>
                <ul className="mt-3 list-none space-y-1 p-0">
                  {licences.map((one) => (
                    <li key={one.id}>
                      {one.number
                        ? `${one.name}, ${blog('membership', { number: one.number })}`
                        : one.name}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
        </div>
      </Section>

      {texts.docs.length ? (
        <PostList
          heading={t('writes')}
          posts={toCards(texts.docs, locale, context.script)}
          locale={locale}
          labels={context.labels}
        />
      ) : null}
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}): Promise<Metadata> {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) return {};
  const author = await person(slug, locale);
  if (!author) return {};
  const title = publicText(author.title, false);
  return pageMetadata({
    site,
    locale,
    path: `/autori/${slug}`,
    title: title ? `${author.name}, ${title}` : author.name,
    description: publicText(author.bio, false) ?? '',
  });
}
