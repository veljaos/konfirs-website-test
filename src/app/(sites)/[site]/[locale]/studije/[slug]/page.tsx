import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { PostCta } from '@/components/blog/post-cta';
import { Prose } from '@/components/content/prose';
import { Section, SectionHeading } from '@/components/sections/section';
import { StatsRow } from '@/components/sections/stats-row';
import { Badge } from '@/components/ui/badge';
import { JsonLdScript } from '@/components/seo/json-ld';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { docBySlug, listByCollection, previewing } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';
import { Related } from '@/components/content/related-pages';

export const revalidate = 3600;

/**
 * One case study: the problem, what was done, and the numbers.
 *
 * The company's name is shown only when the `company` field holds one, which
 * the collection says means permission was given. With no name the trade and
 * the size stand in, and the page says plainly that the name is withheld
 * rather than inventing an initial.
 */
export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}) {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'studije');
  const { script } = await requestContext();

  const found = await docBySlug('caseStudies', slug, locale, site);
  if (!found) notFound();
  // A seeded study is shape for the admin, not a client's story: outside the
  // preview the page does not exist until the numbers and the name are
  // confirmed and `placeholderNote` is cleared.
  const note = (found as { placeholderNote?: string | null }).placeholderNote;
  if (note && note.trim() !== '' && !(await previewing())) notFound();

  const row = applyScript(found, locale, script) as Record<string, unknown>;
  const t = await getTranslations('caseStudies');
  const cta = await getTranslations('postCta');

  const metrics = (Array.isArray(row.metrics) ? row.metrics : []).map((entry) => {
    const metric = entry as Record<string, unknown>;
    return { label: String(metric.label ?? ''), value: String(metric.value ?? '') };
  });

  const others = await listByCollection('caseStudies', {
    site,
    locale,
    limit: 6,
    confirmedOnly: true,
  });
  const title = String(row.title ?? '');

  return (
    <>
      <JsonLdScript
        data={breadcrumbJsonLd(
          [
            { label: t('title'), path: '/studije' },
            { label: title, path: `/studije/${slug}` },
          ],
          site,
          locale,
        )}
      />

      <Section spacing="tight">
        <div className="mx-auto w-full max-w-[72ch]">
          <p className="flex flex-wrap items-center gap-2 text-sm text-ink-body">
            {row.industry ? <Badge>{String(row.industry)}</Badge> : null}
            <span>{row.company ? String(row.company) : t('anonymous')}</span>
          </p>
          <SectionHeading heading={title} level={1} className="mt-3" />

          <h2 className="text-xl">{t('problem')}</h2>
          <p className="measure mt-2">{String(row.problem ?? '')}</p>

          <h2 className="mt-8 text-xl">{t('whatWeDid')}</h2>
          <p className="measure mt-2">{String(row.whatWeDid ?? '')}</p>

          {row.body ? (
            <div className="mt-8">
              <Prose content={row.body as never} />
            </div>
          ) : null}
        </div>
      </Section>

      {metrics.length ? (
        <StatsRow
          heading={t('numbers')}
          stats={metrics.map((m) => ({ value: m.value, label: m.label }))}
        />
      ) : null}

      <PostCta kind="one-question" site={site} locale={locale} t={cta} />

      {others.docs.length > 1 ? (
        <Section tone="sunken" spacing="tight">
          <h2 className="mb-4 text-lg">{t('others')}</h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {(applyScript(others.docs, locale, script) as Record<string, unknown>[])
              .filter((other) => String(other.slug) !== slug)
              .map((other) => (
                <li key={String(other.id)}>
                  <a
                    href={localePath(`/studije/${String(other.slug)}`, locale)}
                    className="block h-full rounded-[var(--radius)] border border-border bg-surface p-4 transition-colors hover:border-accent"
                  >
                    <span className="block font-medium">{String(other.title ?? '')}</span>
                    <span className="mt-1 block text-sm text-ink-body">
                      {String(other.problem ?? '')}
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
        path={`/studije/${slug}`}
        text={[String(row.title ?? ''), String(row.problem ?? '')].filter(Boolean).join(' ')}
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
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'studije')) return {};
  const row = await docBySlug('caseStudies', slug, locale, site);
  if (!row) return {};

  return pageMetadata({
    site,
    locale,
    path: `/studije/${slug}`,
    title: String(row.title ?? ''),
    description: typeof row.problem === 'string' ? row.problem : null,
    seo: row.seo as Record<string, unknown> | undefined,
  });
}
