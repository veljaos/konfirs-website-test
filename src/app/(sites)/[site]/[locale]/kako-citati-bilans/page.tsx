import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Beside } from '@/components/content/related-pages';
import { PostCta } from '@/components/blog/post-cta';
import { PageHeading } from '@/components/content/page-heading';
import {
  EXAMPLE_PERIOD,
  STATEMENTS,
  amountOf,
  readings,
  type Reading,
  type Statement,
  type StatementLine,
} from '@/lib/statements/example';
import { formatDate, formatNumber, formatPercent } from '@/lib/i18n/format';
import { isLocale, type Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { docBySlug } from '@/lib/payload/queries';
import { isSiteKey } from '@/lib/site';

export const revalidate = 86400;

/** The blog series that reads a balance sheet at length, if it exists. */
const SERIES_SLUG = 'citanje-bilansa';

/**
 * One worked set of statements, every line openable.
 *
 * The brief asks for hover or tap to explain each line. Each line is a
 * `details` element instead: hover alone cannot be reached from a phone or
 * from a keyboard, while `details` opens on tap, on click, on Enter and in a
 * screen reader, and it needs no script at all. A reader who wants the whole
 * thing at once can still use the browser's own find-on-page, which opens
 * closed disclosures in current browsers.
 *
 * Every figure, subtotal and ratio is computed in src/lib/statements/example,
 * so the table cannot disagree with the reading under it.
 */
export default async function BalanceGuidePage({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'kako-citati-bilans');

  const t = await getTranslations('statements');
  const cta = await getTranslations('postCta');

  // The blog walks the same ground at length. Link it only if it is there:
  // a series an editor removes should not leave a dead link behind.
  const series = await docBySlug('series', SERIES_SLUG, locale, site);

  return (
    <>
      <div className="section">
        <div className="container-site">
          <div className="measure">
            <PageHeading>{t('title')}</PageHeading>
            <p className="mt-4 text-lg text-ink-body">{t('lead')}</p>
            <p className="mt-6 text-sm text-ink-body">{t('exampleNote')}</p>
            <p className="mt-1 text-sm text-ink-body">{t('currencyNote')}</p>
            <p className="mt-1 text-sm text-ink-body">{t('openHint')}</p>
          </div>

          {STATEMENTS.map((statement) => (
            <Sheet key={statement.id} statement={statement} locale={locale} t={t} />
          ))}

          <section className="mt-16 measure">
            <h2 className="text-2xl">{t('readings.title')}</h2>
            <p className="mt-3 text-ink-body">{t('readings.lead')}</p>
            <dl className="mt-6 flex flex-col gap-5">
              {readings().map((reading) => (
                <div key={reading.id}>
                  <dt className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="font-medium">{t(`readings.${reading.id}.label`)}</span>
                    <span className="text-xl font-semibold tabular-nums">
                      {readingValue(reading, locale, t('readings.daysUnit'))}
                    </span>
                  </dt>
                  <dd className="mt-1 text-sm text-ink-body">
                    {t(`readings.${reading.id}.meaning`)}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="mt-16 measure">
            <h2 className="text-2xl">{t('next.title')}</h2>
            <p className="mt-3 text-ink-body">{t('next.glossaryNote')}</p>
            <ul className="mt-3 flex flex-col gap-2">
              <li>
                <Link
                  href={localePath('/recnik', locale)}
                  className="text-accent-text underline underline-offset-4"
                >
                  {t('next.glossary')}
                </Link>
              </li>
              {series ? (
                <li>
                  <Link
                    href={localePath(`/blog/serija/${SERIES_SLUG}`, locale)}
                    className="text-accent-text underline underline-offset-4"
                  >
                    {t('next.series')}
                  </Link>
                </li>
              ) : null}
            </ul>
          </section>

          <div className="mt-16">
            <PostCta kind="trial-report" site={site} locale={locale} t={cta} />
          </div>
        </div>
      </div>
      <Beside site={site} locale={locale} path="/kako-citati-bilans" />
    </>
  );
}

type Translate = Awaited<ReturnType<typeof getTranslations>>;

function Sheet({ statement, locale, t }: { statement: Statement; locale: Locale; t: Translate }) {
  return (
    <section className="mt-14 measure">
      <h2 className="text-2xl">{t(`sheets.${statement.id}.title`)}</h2>
      <p className="mt-1 text-sm text-ink-body">
        {statement.id === 'balance'
          ? t(`sheets.${statement.id}.subtitle`, {
              date: formatDate(EXAMPLE_PERIOD.day, locale),
            })
          : t(`sheets.${statement.id}.subtitle`, { year: EXAMPLE_PERIOD.year })}
      </p>
      <p className="mt-3 text-ink-body">{t(`sheets.${statement.id}.intro`)}</p>

      <div className="mt-6 overflow-hidden rounded-[var(--radius-sm)] border border-border">
        {statement.groups.map((group) => (
          <div key={group.id} className="border-b border-border last:border-b-0">
            {/*
              A group whose only line is the grand total would print its name
              twice, once as the heading and once as the line.
            */}
            {group.lines.length > 1 ? (
              <h3 className="bg-surface-sunken px-4 py-2 text-sm font-medium tracking-wide text-ink-body uppercase">
                {t(`groups.${group.id}`)}
              </h3>
            ) : null}
            <ul>
              {group.lines.map((line) => (
                <li key={line.id} className="border-t border-border">
                  <Line line={line} locale={locale} t={t} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function Line({ line, locale, t }: { line: StatementLine; locale: Locale; t: Translate }) {
  const total = Boolean(line.sums);
  const amount = amountOf(line);
  const watch = t.has(`lines.${line.id}.watch`) ? t(`lines.${line.id}.watch`) : null;

  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-x-4 px-4 py-3 hover:bg-surface-sunken">
        <span className={total ? 'font-semibold' : ''}>{t(`lines.${line.id}.label`)}</span>
        <span className={`tabular-nums ${total ? 'font-semibold' : ''}`}>
          {formatNumber(amount, { decimals: 0 }, locale)}
        </span>
      </summary>
      <div className="border-t border-border bg-surface-sunken px-4 py-4 text-sm">
        <p className="text-xs font-medium tracking-wide text-ink-body uppercase">
          {t('whatItMeans')}
        </p>
        <p className="mt-1">{t(`lines.${line.id}.meaning`)}</p>
        {watch ? (
          <>
            <p className="mt-4 text-xs font-medium tracking-wide text-ink-body uppercase">
              {t('whatToWatch')}
            </p>
            <p className="mt-1">{watch}</p>
          </>
        ) : null}
      </div>
    </details>
  );
}

function readingValue(reading: Reading, locale: Locale, daysUnit: string): string {
  if (reading.kind === 'share') return formatPercent(reading.value * 100, locale);
  if (reading.kind === 'days')
    return `${formatNumber(Math.round(reading.value), { decimals: 0 }, locale)} ${daysUnit}`;
  return formatNumber(reading.value, { decimals: 2 }, locale);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'kako-citati-bilans')) return {};
  const t = await getTranslations({ locale, namespace: 'statements' });

  return pageMetadata({
    site,
    locale,
    path: '/kako-citati-bilans',
    title: t('title'),
    description: t('lead'),
  });
}
