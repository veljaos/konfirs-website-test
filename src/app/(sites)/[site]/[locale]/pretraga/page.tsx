import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Badge } from '@/components/ui/badge';
import { PageHeading } from '@/components/content/page-heading';
import { canAccess } from '@/lib/access';
import { currentViewer } from '@/lib/auth/viewer';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { requireRoute } from '@/lib/routes';
import { search, type SearchHit } from '@/lib/search/query';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';

export const dynamic = 'force-dynamic';

/**
 * One search box for one host.
 *
 * It is a plain GET form: the query is in the address, so a result can be
 * linked to and the back button does what it looks like it does. A locked
 * document is listed with its title and a word saying what it takes to open
 * it, exactly as the document lists do — finding out that something exists
 * is not the part anybody pays for.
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

  const answer = term.trim() ? await search(payload, term, { site, locale }) : null;

  return (
    <div className="section">
      <div className="container-site">
        <PageHeading>{t('title')}</PageHeading>

        <form action={localePath('/pretraga', locale)} method="get" className="mt-8 max-w-xl">
          <label htmlFor="q" className="sr-only">
            {t('placeholder')}
          </label>
          <div className="flex gap-2">
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={term}
              placeholder={t('placeholder')}
              autoFocus
              className="min-h-11 w-full rounded-[var(--radius-sm)] border border-border-control bg-bg px-4 text-base"
            />
            <button
              type="submit"
              className="min-h-11 shrink-0 rounded-[var(--radius-sm)] bg-accent px-5 text-accent-ink"
            >
              {t('title')}
            </button>
          </div>
        </form>

        {answer ? (
          answer.hits.length === 0 ? (
            <div className="mt-10 measure">
              <p>{t('noResults', { query: term })}</p>
              <p className="mt-2 text-ink-body">{t('noResultsHint')}</p>
            </div>
          ) : (
            <>
              <p className="mt-10 text-ink-body">{t('resultCount', { count: answer.total })}</p>
              <ul className="mt-4 flex flex-col">
                {answer.hits.map((hit) => (
                  <li key={hit.id} className="border-b border-border py-5 last:border-0">
                    <Link
                      href={localePath(hit.path, locale)}
                      className="font-medium text-ink underline-offset-4 hover:underline"
                    >
                      {hit.title}
                    </Link>
                    {hit.excerpt ? (
                      <p className="mt-1 measure text-sm text-ink-body">{hit.excerpt}</p>
                    ) : null}
                    <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-body">
                      <span>{t(`types.${hit.collection}`)}</span>
                      {locked(hit, viewer) ? (
                        <Badge tone="neutral">
                          {hit.access === 'subscription'
                            ? t('locked.subscription')
                            : t('locked.account')}
                        </Badge>
                      ) : null}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          )
        ) : null}
      </div>
    </div>
  );
}

function locked(hit: SearchHit, viewer: Awaited<ReturnType<typeof currentViewer>>): boolean {
  return !canAccess(viewer, { access: hit.access });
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
