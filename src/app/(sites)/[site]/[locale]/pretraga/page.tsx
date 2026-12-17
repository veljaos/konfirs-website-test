import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { PageHeading } from '@/components/content/page-heading';
import { SearchBox } from '@/components/search/search-box';
import { SearchResults, groupHits } from '@/components/search/results';
import { canAccess } from '@/lib/access';
import { currentViewer } from '@/lib/auth/viewer';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { requireRoute } from '@/lib/routes';
import { hybridSearch, type HybridHit } from '@/lib/search/hybrid';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';

export const dynamic = 'force-dynamic';

/**
 * One search over everything, in the words a person would say it.
 *
 * Two halves behind one box: Meilisearch for the word somebody typed, and
 * bge-m3 in pgvector for what they meant. Fused with reciprocal rank
 * fusion, grouped by what each result is, and shown with the passage that
 * matched. See lib/search/hybrid.ts.
 *
 * It is a plain GET form: the query is in the address, so a result can be
 * linked to and the back button does what it looks like it does. A locked
 * document is listed with its title and a word saying what it takes to open
 * it, exactly as the document lists do — finding out that something exists
 * is not the part anybody pays for.
 *
 * It never writes an answer. The line under the results says so, because a
 * search that looks like it might have is a promise Konfirs has not made.
 */
export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'pretraga');

  const query = await searchParams;
  const term = typeof query.q === 'string' ? query.q : '';

  const t = await getTranslations('search');

  const payload = await payloadClient();
  const viewer = await currentViewer();

  const answer = term.trim() ? await hybridSearch(payload, term, { site, locale }) : null;

  return (
    <div className="section">
      <div className="container-site">
        <PageHeading>{t('title')}</PageHeading>
        <p className="measure text-ink-body mt-3">{t('ask')}</p>

        <SearchBox
          action={localePath('/pretraga', locale)}
          term={term}
          label={t('placeholder')}
          placeholder={t('placeholder')}
          submit={t('submit')}
          autoFocus
          className="mt-6"
        />

        {answer ? (
          answer.hits.length === 0 ? (
            <div className="measure mt-10">
              <p>{t('noResults', { query: term })}</p>
              <p className="text-ink-body mt-2">{t('noResultsHint')}</p>
            </div>
          ) : (
            <>
              <p className="text-ink-body mt-10">{t('resultCount', { count: answer.total })}</p>
              <SearchResults
                groups={groupHits(answer.hits)}
                term={term}
                locale={locale}
                site={site}
                labels={{
                  kind: (collection) => kindLabel(t, collection),
                  locked: (hit) => lockedLabel(t, hit, viewer),
                  bySense: t('bySense'),
                }}
              />
              <p className="text-ink-muted measure mt-10 text-sm">{t('noAnswers')}</p>
            </>
          )
        ) : null}
      </div>
    </div>
  );
}

/** The name of a kind, or the kind's own key where nobody has named it. */
function kindLabel(t: Awaited<ReturnType<typeof getTranslations>>, collection: string): string {
  const key = `types.${collection}`;
  const label = t.has(key) ? t(key) : '';
  return label || t('groupOther');
}

function lockedLabel(
  t: Awaited<ReturnType<typeof getTranslations>>,
  hit: HybridHit,
  viewer: Awaited<ReturnType<typeof currentViewer>>,
): string | null {
  if (canAccess(viewer, { access: hit.access })) return null;
  return hit.access === 'subscription' ? t('locked.subscription') : t('locked.account');
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: 'search' });

  return {
    ...pageMetadata({ title: t('title'), path: '/pretraga', site, locale }),
    robots: { index: false, follow: true },
  };
}
