import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { PageHeading } from '@/components/content/page-heading';
import { SearchFilters } from '@/components/search/filters';
import { SearchResults } from '@/components/search/results';
import { SearchTypeahead } from '@/components/search/typeahead';
import { canAccess } from '@/lib/access';
import { currentViewer } from '@/lib/auth/viewer';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { requireRoute } from '@/lib/routes';
import { hybridSearch, type HybridHit } from '@/lib/search/hybrid';
import { logSearch } from '@/lib/search/log';
import { hasNoAnswer, mayHelp } from '@/lib/search/query';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey, SITE_KEYS, siteOrigin } from '@/lib/site';

export const dynamic = 'force-dynamic';

/** How many results are shown before "Prikažite još". */
const FIRST = 10;

/**
 * One search over everything, in the words a person would say it.
 *
 * Two halves behind one box: the words somebody typed, and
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
  const kind = typeof query.vrsta === 'string' ? query.vrsta : undefined;

  const t = await getTranslations('search');

  const payload = await payloadClient();
  const viewer = await currentViewer();

  const answer = term.trim() ? await hybridSearch(payload, term, { site, locale, kind }) : null;

  // Said plainly rather than hidden behind ten pages about something else.
  // Not when a filter is on: then it is the filter that finds little.
  const noAnswer = answer !== null && !kind && hasNoAnswer(answer);
  const perhaps = answer !== null && !kind && mayHelp(answer);

  // What was asked and how many answers came back, with nothing at all
  // about who asked. See lib/search/log.ts.
  const searchId = answer
    ? await logSearch(payload, {
        query: term,
        results: answer.hits.length,
        noAnswer,
        site,
        locale,
      })
    : null;

  const all = query.sve === '1';
  const base = localePath('/pretraga', locale);
  const addressOf = (value?: string, everything = false) => {
    const params = new URLSearchParams({ q: term });
    if (value) params.set('vrsta', value);
    if (everything) params.set('sve', '1');
    return `${base}?${params.toString()}`;
  };

  const kindLabel = (one: string) => (t.has(`kinds.${one}`) ? t(`kinds.${one}`) : one);
  const origins = Object.fromEntries(SITE_KEYS.map((one) => [one, siteOrigin(one)]));

  // Never a dead end: the question goes straight into the questionnaire, so
  // a reader who found nothing has somewhere to go that is not the back
  // button.
  const askUs = (
    <p className="mt-6">
      <a
        href={`${origins.www}${localePath('/upitnik', locale)}?pitanje=${encodeURIComponent(term.slice(0, 400))}`}
        className="bg-accent text-accent-ink inline-flex min-h-12 items-center rounded-[var(--radius)] px-6 font-medium"
      >
        {t('noAnswerAsk')}
      </a>
    </p>
  );
  const labels = {
    kind: kindLabel,
    locked: (hit: HybridHit) => lockedLabel(t, hit, viewer),
    bySense: t('bySense'),
  };

  return (
    <div className="section">
      <div className="container-site">
        <div className="centred">
          <PageHeading>{t('title')}</PageHeading>
          <p className="text-ink-body mt-3">{t('ask')}</p>
        </div>

        <SearchTypeahead
          action={base}
          term={term}
          locale={locale}
          label={t('placeholder')}
          placeholder={t('placeholder')}
          submit={t('submit')}
          kindLabels={Object.fromEntries(
            Object.keys(answer?.counts ?? {}).map((one) => [one, kindLabel(one)]),
          )}
          originOf={origins}
          autoFocus={!term.trim()}
          className="mx-auto mt-6"
        />

        {answer ? (
          <div className="mx-auto max-w-[47.5rem]">
            {answer.didYouMean ? (
              <p className="text-ink-body mt-6 text-center">
                {t('didYouMean')}{' '}
                <a
                  href={`${base}?q=${encodeURIComponent(answer.didYouMean)}`}
                  className="text-accent-text font-medium underline underline-offset-4"
                >
                  {answer.didYouMean}
                </a>
                ?
              </p>
            ) : null}

            {noAnswer ? (
              <div className="mt-8">
                <div className="centred">
                  <p className="font-heading text-ink text-xl font-semibold">{t('noAnswer')}</p>
                  <p className="text-ink-body mt-2">{t('noAnswerHint')}</p>
                  {askUs}
                </div>
                {answer.hits.length > 0 ? (
                  <>
                    <h2 className="mt-12 text-lg font-semibold">{t('mayHelp')}</h2>
                    <SearchResults
                      hits={answer.hits.slice(0, 3)}
                      term={term}
                      locale={locale}
                      site={site}
                      searchId={searchId}
                      labels={labels}
                    />
                  </>
                ) : null}
              </div>
            ) : answer.hits.length === 0 ? (
              <p className="mt-8 text-center">{t('noResults', { query: term })}</p>
            ) : (
              <>
                {perhaps ? (
                  <h2 className="font-heading text-ink mt-8 text-center text-xl font-semibold">
                    {t('mayHelp')}
                  </h2>
                ) : null}
                <div className="centred">
                  <SearchFilters
                    counts={answer.counts}
                    current={kind}
                    href={(value) => addressOf(value)}
                    labels={kindLabel}
                    allLabel={t('all')}
                    total={Object.values(answer.counts).reduce((sum, one) => sum + one, 0)}
                  />
                </div>
                <p className="text-ink-body mt-6 text-sm">
                  {t('resultCount', { count: answer.total })}
                </p>
                <SearchResults
                  hits={all ? answer.hits : answer.hits.slice(0, FIRST)}
                  term={term}
                  locale={locale}
                  site={site}
                  searchId={searchId}
                  labels={labels}
                />
                {!all && answer.hits.length > FIRST ? (
                  <p className="mt-6">
                    <a
                      href={`${addressOf(kind, true)}#rezultat-${String(FIRST + 1)}`}
                      className="text-accent-text font-medium underline underline-offset-4"
                    >
                      {t('more', { count: answer.hits.length - FIRST })}
                    </a>
                  </p>
                ) : null}
                {perhaps ? (
                  <div className="centred mt-12">
                    <p className="font-heading text-ink text-lg font-semibold">
                      {t('notWhatYouAsked')}
                    </p>
                    <p className="text-ink-body mt-2">{t('noAnswerHint')}</p>
                    {askUs}
                  </div>
                ) : null}
                <p className="text-ink-muted measure mt-10 text-sm">{t('noAnswers')}</p>
              </>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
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
    ...(await pageMetadata({ title: t('title'), path: '/pretraga', site, locale })),
    robots: { index: false, follow: true },
  };
}
