import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { CalculatorRuntime } from '@/components/calculators/registry';
import { Section, SectionHeading } from '@/components/sections/section';
import { Alert } from '@/components/ui/alert';
import { isCalculatorKind } from '@/lib/calculators/kinds';
import { currentYear, PARAMETERS_USED } from '@/lib/calculators/parameters';
import { resolveParameters } from '@/lib/calculators/resolve';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { latestList } from '@/lib/nbs/store';
import { payloadClient } from '@/lib/payload/client';
import { docBySlug, listByCollection } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';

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
  const { script } = await requestContext();

  const found = await docBySlug('calculators', slug, locale, site);
  if (!found) notFound();

  const row = applyScript(found, locale, script) as Record<string, unknown>;
  const kind = String(row.kind ?? '');
  if (!isCalculatorKind(kind)) notFound();

  const askedYear = Number(Array.isArray(query.godina) ? query.godina[0] : query.godina);
  const year = Number.isInteger(askedYear) ? askedYear : currentYear();
  const parameters = applyScript(await resolveParameters(locale, year), locale, script);

  // Only the calculator that converts currency needs the bank's list, and it
  // reads it from our own database: nothing here calls the National Bank.
  const rates = kind === 'kursna-lista' ? await latestList(await payloadClient()) : null;

  const t = await getTranslations('calculatorsPage');
  const others = await listByCollection('calculators', { site, locale, limit: 12 });
  const name = String(row.name ?? '');
  const privacyHref = localePath('/pravno/privatnost', locale);

  return (
    <>
      <Section spacing="tight">
        <SectionHeading
          heading={name}
          intro={typeof row.description === 'string' ? row.description : null}
          level={1}
        />
        {!parameters.confirmed && PARAMETERS_USED[kind].length > 0 ? (
          <Alert tone="warning" className="measure">
            <p>{t('parametersUnconfirmed', { year: parameters.year })}</p>
          </Alert>
        ) : null}
      </Section>

      <Section spacing="tight">
        <CalculatorRuntime
          kind={kind}
          parameters={parameters}
          rates={rates}
          sendResult={{
            calculator: slug,
            calculatorName: name,
            site,
            privacyHref,
          }}
        />
      </Section>

      {others.docs.length > 1 ? (
        <Section tone="sunken">
          <h2 className="mb-6 text-xl">{t('lead')}</h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {(applyScript(others.docs, locale, script) as Record<string, unknown>[])
              .filter((other) => String(other.slug) !== slug)
              .map((other) => (
                <li key={String(other.id)}>
                  <a
                    href={localePath(`/kalkulatori/${String(other.slug)}`, locale)}
                    className="block h-full rounded-[var(--radius-lg)] border border-border bg-surface p-5 transition-colors hover:border-accent"
                  >
                    <span className="block font-heading">{String(other.name ?? '')}</span>
                    <span className="mt-1 block text-sm text-ink-body">
                      {String(other.description ?? '')}
                    </span>
                  </a>
                </li>
              ))}
          </ul>
        </Section>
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
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'kalkulatori')) return {};
  const row = await docBySlug('calculators', slug, locale, site);
  if (!row) return {};

  return pageMetadata({
    site,
    locale,
    path: `/kalkulatori/${slug}`,
    title: String(row.name ?? ''),
    description: typeof row.description === 'string' ? row.description : null,
    seo: row.seo as Record<string, unknown> | undefined,
  });
}
