import type { Metadata } from 'next';
import { twoViews } from '@/lib/calculators/severance-views.server';
import { draftMode } from 'next/headers';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { CalculatorRuntime } from '@/components/calculators/registry';
import { Section, SectionHeading } from '@/components/sections/section';
import { isUnread, publicText } from '@/lib/blocks/placeholders';
import { isCalculatorKind } from '@/lib/calculators/kinds';
import { currentYear, PARAMETERS_USED } from '@/lib/calculators/parameters';
import {
  resolveDefaultParameters,
  resolveParameters,
  resolveStatutory,
} from '@/lib/calculators/resolve';
import { isLocale, type Locale } from '@/lib/i18n/locales';
import { localePath, privacyUrl } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { latestList } from '@/lib/nbs/store';
import { payloadClient } from '@/lib/payload/client';
import { docBySlug, listByCollection } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { keepToLanguage } from '@/lib/i18n/available';
import { requireRoute, serves } from '@/lib/routes';
import { languageTag, pageMetadata, pageUrl } from '@/lib/seo/metadata';
import { Trail } from '@/components/content/trail';
import { JsonLdScript } from '@/components/seo/json-ld';
import { calculatorJsonLd } from '@/lib/seo/json-ld';
import { movedOrNotFound } from '@/lib/redirects';
import { isSiteKey } from '@/lib/site';
import { today } from '@/lib/time/day';
import { Related } from '@/components/content/related-pages';

export const revalidate = 3600;

/**
 * One calculator. The row in `calculators` supplies the words around it; the
 * arithmetic is a pure function and the figures come from the parameter
 * global for the year asked for, so a reader can look at last year's rules by
 * putting `?godina=2026` in the address.
 */
export default async function CalculatorPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale, slug } = await params;
  const query = await searchParams;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'kalkulatori');
  await keepToLanguage(site, locale, `/kalkulatori/${slug}`);
  const { script } = await requestContext();
  const { isEnabled: preview } = await draftMode();

  const found = await docBySlug('calculators', slug, locale, site);
  if (!found) return movedOrNotFound(site, locale, `/kalkulatori/${slug}`);

  const row = applyScript(found, locale, script) as Record<string, unknown>;
  const kind = String(row.kind ?? '');
  if (!isCalculatorKind(kind)) notFound();

  // A year in the address is shown whatever its state; with no year the page
  // opens on the last confirmed one, so nobody is handed figures that have
  // not been checked. `standingIn` is true when that is not this year.
  const askedYear = Number(Array.isArray(query.godina) ? query.godina[0] : query.godina);
  const asked = Number.isInteger(askedYear) ? askedYear : currentYear();
  const resolved = Number.isInteger(askedYear)
    ? { parameters: await resolveParameters(locale, asked), asked, standingIn: false }
    : await resolveDefaultParameters(locale, asked);
  const parameters = applyScript(resolved.parameters, locale, script);

  // Only the calculator that converts currency needs the bank's list, and it
  // reads it from our own database: nothing here calls the National Bank.
  const rates = kind === 'kursna-lista' ? await latestList(await payloadClient()) : null;

  const statutory =
    kind === 'zatezna-kamata' || kind === 'otpremnina'
      ? { figures: applyScript(await resolveStatutory(), locale, script), today: today() }
      : undefined;

  const severanceViews =
    kind === 'otpremnina' ? applyScript(await twoViews(locale), locale, script) : null;

  const calc = await getTranslations('calculators');
  const library = await getTranslations('library');
  const others = await listByCollection('calculators', { site, locale, limit: 12 });
  const name = String(row.name ?? '');
  const privacyHref = privacyUrl(site);

  return (
    <>
      <JsonLdScript
        data={calculatorJsonLd({
          name,
          description: String(row.description ?? ''),
          url: pageUrl(`/kalkulatori/${slug}`, site, locale, script),
          inLanguage: languageTag(locale, script),
        })}
      />
      <Trail site={site} locale={locale} path={`/kalkulatori/${slug}`} title={name} />
      <Section spacing="tight" centred>
        <SectionHeading
          align="center"
          heading={name}
          intro={typeof row.description === 'string' ? row.description : null}
          level={1}
        />
      </Section>

      {/* The calculator belongs to the heading above it, so it does not
          start a band of its own. */}
      <Section spacing="tight" className="pt-0">
        <CalculatorRuntime
          kind={kind}
          parameters={parameters}
          rates={rates}
          statutory={statutory}
          severanceViews={severanceViews}
          sendResult={{
            calculator: slug,
            calculatorName: name,
            site,
            privacyHref,
          }}
          questionnaireHref={localePath('/upitnik', locale)}
          settings={{
            // A criterion that is still a placeholder is not shown to a
            // visitor, like every other placeholder on the site: the
            // calculator then says the criteria are not in yet rather than
            // listing nine notes to ourselves. The admin preview sees them.
            // One note over all nine does the same for the whole list.
            criteria:
              Array.isArray(row.criteria) &&
              (preview || !isUnread(String(row.placeholderNote ?? '')))
                ? row.criteria
                    .map((entry) =>
                      entry && typeof entry === 'object' && 'text' in entry
                        ? (publicText(String((entry as { text?: unknown }).text ?? ''), preview) ??
                          '')
                        : '',
                    )
                    .filter((text) => text !== '')
                : [],
            threshold: typeof row.failThreshold === 'number' ? row.failThreshold : 5,
          }}
          quickAmounts={
            Array.isArray(row.quickAmounts)
              ? row.quickAmounts
                  .map((entry) =>
                    entry && typeof entry === 'object' && 'amount' in entry
                      ? Number((entry as { amount?: unknown }).amount)
                      : Number.NaN,
                  )
                  .filter((amount) => Number.isFinite(amount) && amount > 0)
                  .slice(0, 4)
              : []
          }
          asked={
            PARAMETERS_USED[kind].length > 0 && resolved.standingIn ? resolved.asked : undefined
          }
        />
      </Section>

      {others.docs.length > 1 ? (
        <Section tone="sunken">
          {/* "Ostali kalkulatori": the sentence that stood here was the
              page's caveat for a second time, and the thing a reader is
              looking at is a list of other calculators. */}
          <h2 className="mb-6 text-xl">{calc('otherCalculators')}</h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {(applyScript(others.docs, locale, script) as Record<string, unknown>[])
              .filter((other) => String(other.slug) !== slug)
              .map((other) => (
                <li key={String(other.id)}>
                  {/* The whole card is the link, and it says so: without the
                      "Otvorite" line and the arrow it read as a panel of
                      text that happened to be clickable. */}
                  <a
                    href={localePath(`/kalkulatori/${String(other.slug)}`, locale)}
                    className="group border-border bg-surface hover:border-accent flex h-full flex-col rounded-[var(--radius-lg)] border p-5 transition-colors"
                  >
                    <span className="font-heading block">{String(other.name ?? '')}</span>
                    <span className="text-ink-body mt-1 block text-sm">
                      {String(other.description ?? '')}
                    </span>
                    <span className="text-accent-text mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium">
                      {library('open')}
                      <ArrowRight
                        aria-hidden
                        strokeWidth={1.5}
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                      />
                    </span>
                  </a>
                </li>
              ))}
          </ul>
        </Section>
      ) : null}
      <Related
        row={row}
        site={site}
        locale={locale}
        path={`/kalkulatori/${slug}`}
        text={[String(row.name ?? ''), String(row.answers ?? '')].filter(Boolean).join(' ')}
      />
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}): Promise<Metadata> {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'kalkulatori')) return {};
  const row = await docBySlug('calculators', slug, locale, site);
  if (!row) return {};

  return pageMetadata({
    site,
    locale,
    path: `/kalkulatori/${slug}`,
    year: await figuresYear(String(row.kind ?? ''), locale),
    title: String(row.name ?? ''),
    description: typeof row.description === 'string' ? row.description : null,
    seo: row.seo as Record<string, unknown> | undefined,
  });
}

/** The year whose figures the calculator opens with, or null if it has none. */
async function figuresYear(kind: string, locale: Locale): Promise<number | null> {
  if (!isCalculatorKind(kind)) return null;
  // Rates that change on days of their own: they are as of today.
  if (kind === 'zatezna-kamata' || kind === 'otpremnina') return currentYear();
  if (!PARAMETERS_USED[kind].length) return null;
  return (await resolveDefaultParameters(locale)).parameters.year;
}
