import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { PostCta } from '@/components/blog/post-cta';
import { Prose } from '@/components/content/prose';
import { Section, SectionHeading } from '@/components/sections/section';
import { Badge } from '@/components/ui/badge';
import { JsonLdScript } from '@/components/seo/json-ld';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { docBySlug, listByCollection } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { serviceJsonLd } from '@/lib/seo/json-ld';
import { keepToLanguage } from '@/lib/i18n/available';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata, pageUrl } from '@/lib/seo/metadata';
import { Trail } from '@/components/content/trail';
import { movedOrNotFound } from '@/lib/redirects';
import { isSiteKey } from '@/lib/site';
import { Related } from '@/components/content/related-pages';

export const revalidate = 3600;

/**
 * One page per trade: what is particular about its books, the mistakes that
 * keep coming back, and where VAT and fiscal receipts sit for it.
 *
 * Written as content, not as a landing-page template with the trade's name
 * substituted in, because a page that only swaps a word is the kind of page
 * the brief's "it must not look generated" rule exists to prevent.
 */
export default async function IndustryPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}) {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'knjigovodstvo-za');
  await keepToLanguage(site, locale, `/knjigovodstvo-za/${slug}`);
  const { script } = await requestContext();

  const found = await docBySlug('industries', slug, locale);
  if (!found) return movedOrNotFound(site, locale, `/knjigovodstvo-za/${slug}`);

  const row = applyScript(found, locale, script) as Record<string, unknown>;
  const t = await getTranslations('industry');
  const all = await getTranslations('industries');
  const cta = await getTranslations('postCta');
  const name = String(row.name ?? '');

  const others = await listByCollection('industries', { locale, limit: 24, sort: 'name' });

  return (
    <>
      <JsonLdScript
        data={serviceJsonLd({
          name: `${all('title')}: ${name}`,
          description: String(row.summary ?? ''),
          url: pageUrl(`/knjigovodstvo-za/${slug}`, site, locale, script),
        })}
      />
      <Trail site={site} locale={locale} path={`/knjigovodstvo-za/${slug}`} title={name} />

      <Section spacing="tight">
        <SectionHeading
          heading={name}
          intro={typeof row.summary === 'string' ? row.summary : null}
          level={1}
        />
        <p className="flex flex-wrap items-center gap-2">
          {row.code ? <Badge>{String(row.code)}</Badge> : null}
          <Badge tone={row.fiscalization ? 'warning' : 'neutral'}>
            {row.fiscalization ? t('fiscalYes') : t('fiscalNo')}
          </Badge>
        </p>
      </Section>

      {row.specifics ? (
        <Section spacing="tight">
          <div className="mx-auto w-full max-w-[72ch]">
            <h2 className="text-2xl">{t('specificsHeading')}</h2>
            <div className="mt-4">
              <Prose content={row.specifics as never} />
            </div>
          </div>
        </Section>
      ) : null}

      {row.typicalMistakes ? (
        <Section spacing="tight" tone="sunken">
          <div className="mx-auto w-full max-w-[72ch]">
            <h2 className="text-2xl">{t('mistakesHeading')}</h2>
            <div className="mt-4">
              <Prose content={row.typicalMistakes as never} />
            </div>
          </div>
        </Section>
      ) : null}

      {row.vatNotes ? (
        <Section spacing="tight">
          <div className="mx-auto w-full max-w-[72ch]">
            <h2 className="text-2xl">{t('vatHeading')}</h2>
            <p className="mt-4">{String(row.vatNotes)}</p>
          </div>
        </Section>
      ) : null}

      {row.body ? (
        <Section spacing="tight">
          <div className="mx-auto w-full max-w-[72ch]">
            <Prose content={row.body as never} />
          </div>
        </Section>
      ) : null}

      <PostCta kind="intake" site={site} locale={locale} t={cta} />

      {others.docs.length > 1 ? (
        <Section tone="sunken" spacing="tight">
          <h2 className="mb-4 text-lg">{t('allIndustries')}</h2>
          <ul className="flex flex-wrap gap-2">
            {(applyScript(others.docs, locale, script) as Record<string, unknown>[])
              .filter((other) => String(other.slug) !== slug)
              .map((other) => (
                <li key={String(other.id)}>
                  <a href={localePath(`/knjigovodstvo-za/${String(other.slug)}`, locale)}>
                    <Badge className="hover:border-accent">{String(other.name ?? '')}</Badge>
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
        path={`/knjigovodstvo-za/${slug}`}
        text={[String(row.name ?? ''), String(row.summary ?? '')].filter(Boolean).join(' ')}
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
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'knjigovodstvo-za')) return {};
  const row = await docBySlug('industries', slug, locale);
  if (!row) return {};

  return pageMetadata({
    site,
    locale,
    path: `/knjigovodstvo-za/${slug}`,
    title: String(row.name ?? ''),
    description: typeof row.summary === 'string' ? row.summary : null,
    seo: row.seo as Record<string, unknown> | undefined,
  });
}
