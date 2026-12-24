import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Beside } from '@/components/content/related-pages';
import { FeedDocs } from '@/components/rates/feed-docs';
import { RateTable } from '@/components/rates/rate-table';
import { Section, SectionHeading } from '@/components/sections/section';
import { Alert } from '@/components/ui/alert';
import { readTypedDay } from '@/lib/time/typed-day';
import { DateInput } from '@/components/ui/date-input';
import { Button } from '@/components/ui/button';
import { formatDate, formatDateTime } from '@/lib/i18n/format';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { listInForce, recentDates } from '@/lib/nbs/store';
import { payloadClient } from '@/lib/payload/client';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey, siteOrigin } from '@/lib/site';
import { today } from '@/lib/time/day';
import { draftMode } from 'next/headers';
import { publicText } from '@/lib/blocks/placeholders';

/**
 * The middle rate, as a page and as three feeds.
 *
 * The page reads our own database, like every other page: nothing here
 * calls the National Bank. A day asked for in the address is answered with
 * the list in force on that day, which on a Sunday is Friday's, and the page
 * says so rather than quietly showing a different date than the one asked
 * for.
 *
 * Fifteen minutes of caching, the same as the feed's: the bank publishes
 * once a working day but may correct within it, and the job runs a few times
 * a day.
 */
export const revalidate = 900;

export default async function MiddleRatePage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'srednji-kurs');

  const query = await searchParams;
  const { isEnabled: preview } = await draftMode();
  const t = await getTranslations('rates');

  const asked = first(query.datum);
  // The rate list is published per calendar day in Serbia, so "today"
  // has to be Serbia's day and not the server's.
  const now = today();
  const wanted = (asked ? readTypedDay(asked) : null) ?? now;

  const payload = await payloadClient();
  const [list, dates] = await Promise.all([
    listInForce(payload, wanted),
    recentDates(payload, 1, 7),
  ]);

  const origin = siteOrigin(site);
  const self = localePath('/srednji-kurs', locale);

  return (
    <>
      <Section spacing="tight">
        <SectionHeading heading={t('title')} intro={t('lead')} level={1} />
      </Section>

      <Section spacing="tight">
        {list === null ? (
          <Alert tone="warning" className="measure">
            <p>{t('noList')}</p>
          </Alert>
        ) : (
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="font-heading text-h3">
                {t('listOn', { date: formatDate(list.date) })}
              </h2>
              <p className="text-small text-ink-muted mt-1">
                {list.number === null ? null : (
                  <>
                    {t('listNumber', { number: String(list.number) })}
                    {' · '}
                  </>
                )}
                {t('source')}
                {list.fetchedAt
                  ? ` · ${t('fetched', { when: formatDateTime(list.fetchedAt) })}`
                  : ''}
              </p>
              {list.date !== wanted ? (
                <p className="text-small text-ink-body mt-2">
                  {t('inForce', { requested: formatDate(wanted), date: formatDate(list.date) })}
                </p>
              ) : null}
            </div>

            <RateTable list={list} />
          </div>
        )}
      </Section>

      <Section spacing="tight" tone="sunken">
        <h2 className="font-heading text-h4">{t('pickHeading')}</h2>
        {/* A plain GET form: the page works with JavaScript switched off, and
            the day ends up in the address, so a link to one day can be sent. */}
        <form method="get" action={self} className="mt-4 flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1 text-sm">
            <label htmlFor="kurs-datum" className="text-ink-body">
              {t('dateLabel')}
            </label>
            <DateInput
              id="kurs-datum"
              name="datum"
              defaultValue={wanted}
              max={now}
              className="w-48"
            />
          </div>
          <Button type="submit" variant="secondary">
            {t('show')}
          </Button>
        </form>

        {dates.length > 0 ? (
          <div className="mt-6">
            <h3 className="text-small text-ink-muted">{t('recent')}</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              <li>
                <a
                  href={self}
                  className="border-border-control hover:border-accent bg-surface inline-flex min-h-11 items-center rounded-[var(--radius-pill)] border px-4 text-sm"
                >
                  {t('todayLink')}
                </a>
              </li>
              {dates.map((date) => (
                <li key={date}>
                  <a
                    href={`${self}?datum=${date}`}
                    aria-current={date === list?.date ? 'page' : undefined}
                    className="border-border-control hover:border-accent bg-surface inline-flex min-h-11 items-center rounded-[var(--radius-pill)] border px-4 text-sm aria-[current=page]:border-accent aria-[current=page]:font-semibold"
                  >
                    {formatDate(date)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Section>

      <Section>
        <FeedDocs origin={origin} />
        {/*
          A note to Veljko, not to a reader: the permission to republish the
          National Bank's list is still being asked for. It carries the
          placeholder mark, so it is read in the preview and nowhere else,
          the same rule the pages follow. A test keeps any other sentence
          with that mark out of the catalogue entirely.
        */}
        {publicText(t('legalNote'), preview) ? (
          <p className="text-small text-ink-muted measure mt-10">{t('legalNote')}</p>
        ) : null}
      </Section>
      <Beside site={site} locale={locale} path="/srednji-kurs" />
    </>
  );
}

function first(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'srednji-kurs')) return {};
  const t = await getTranslations({ locale, namespace: 'rates' });

  return pageMetadata({
    site,
    locale,
    path: '/srednji-kurs',
    title: t('title'),
    description: t('lead'),
  });
}
