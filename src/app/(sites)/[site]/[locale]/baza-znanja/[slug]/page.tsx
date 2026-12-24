import type { Metadata } from 'next';
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Download } from 'lucide-react';
import { Paywall } from '@/components/access/paywall';
import { ValidityBanner } from '@/components/blog/validity-banner';
import { Prose } from '@/components/content/prose';
import { Section, SectionHeading } from '@/components/sections/section';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { accessVerdict } from '@/lib/access';
import { currentViewer } from '@/lib/auth/viewer';
import { publicRichText, publicText } from '@/lib/blocks/placeholders';
import { track } from '@/lib/events/track';
import { formatDate, isoDate } from '@/lib/i18n/format';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { docBySlug, listByCollection, previewing } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { requireRoute, serves } from '@/lib/routes';
import { changedAt } from '@/lib/seo/changed';
import { yearOf } from '@/lib/seo/words';
import { pageMetadata } from '@/lib/seo/metadata';
import { Trail } from '@/components/content/trail';
import { movedOrNotFound } from '@/lib/redirects';
import { isSiteKey } from '@/lib/site';
import { Related } from '@/components/content/related-pages';

/**
 * One entry in the paid archive: an opinion, a ruling, and what it changes in
 * practice.
 *
 * The summary, the source and the date are public and indexed, because that
 * is what a search engine and a prospective subscriber should be able to see.
 * The body is for subscribers. The split is not cosmetic: the body is not
 * rendered at all for a reader who may not have it, so it is not in the page
 * source either.
 */
export default async function KnowledgeBaseEntry({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}) {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'baza-znanja');
  const { script } = await requestContext();

  const found = await docBySlug('knowledgeBase', slug, locale, site);
  if (!found) return movedOrNotFound(site, locale, `/baza-znanja/${slug}`);

  const row = applyScript(found, locale, script) as Record<string, unknown>;
  const viewer = await currentViewer();
  const verdict = accessVerdict(viewer, found as { access?: 'public' | 'email' | 'subscription' });

  const t = await getTranslations('kb');
  const blog = await getTranslations('blog');
  const common = await getTranslations('common');
  const wall = await getTranslations('paywall');

  await track({
    kind: 'kb_opened',
    site,
    path: `/baza-znanja/${slug}`,
    meta: { entry: slug, allowed: verdict.allowed },
    user: viewer ? { id: viewer.id, eventTrackingConsent: viewer.eventTrackingConsent } : null,
  });

  const topics = (Array.isArray(row.topics) ? row.topics : []).map((entry) =>
    String((entry as Record<string, unknown>).topic ?? ''),
  );
  const file = asRow(row.file);
  const related = await listByCollection('knowledgeBase', {
    site,
    locale,
    limit: 6,
    sort: '-date',
  });

  // The date is the act's own, so it goes with the act: without a confirmed
  // source it would be a date of nothing.
  const preview = await previewing();
  const source = publicText(String(row.source ?? ''), preview);
  const body = publicRichText(row.body as SerializedEditorState | null, preview);

  const summary = (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-body">
        {t('summaryHeading')}
      </p>
      <p className="measure mt-2 text-lg">{String(row.summary ?? '')}</p>
    </div>
  );

  return (
    <>
      <Trail
        site={site}
        locale={locale}
        path={`/baza-znanja/${slug}`}
        title={String(row.title ?? '')}
      />

      <Section spacing="tight">
        <div className="mx-auto w-full max-w-[72ch]">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-body">
            {source ? (
              <span>
                {t('source')}: {source}
              </span>
            ) : null}
            {source && row.date ? (
              <time dateTime={isoDate(String(row.date))}>
                {formatDate(String(row.date), locale)}
              </time>
            ) : null}
          </p>
          <SectionHeading heading={String(row.title ?? '')} level={1} className="mt-3" />

          <div className="mb-8">
            <ValidityBanner
              validFrom={typeof row.validFrom === 'string' ? row.validFrom : null}
              validUntil={typeof row.validUntil === 'string' ? row.validUntil : null}
              labels={{
                validFor: (year) => blog('validFor', { year }),
                validUntil: (date) => blog('validUntil', { date }),
              }}
              locale={locale}
            />
          </div>

          {verdict.allowed ? (
            <>
              {summary}
              {body ? (
                <>
                  <h2 className="mt-10 text-xl">{t('bodyHeading')}</h2>
                  <div className="mt-4">
                    <Prose content={body} />
                  </div>
                </>
              ) : null}
              {file?.id ? (
                <p className="mt-8">
                  <Button asChild variant="secondary">
                    <a href={`/api/download/${String(file.id)}`} download>
                      <Download aria-hidden />
                      {t('attachment')}: {common('download')}
                    </a>
                  </Button>
                </p>
              ) : null}
            </>
          ) : (
            <Paywall
              verdict={verdict}
              locale={locale}
              summary={summary}
              labels={{
                loginTitle: wall('loginTitle'),
                loginBody: wall('loginBody'),
                loginAction: wall('loginAction'),
                subscriptionTitle: wall('subscriptionTitle'),
                subscriptionBody: wall('subscriptionBody'),
                subscriptionAction: wall('subscriptionAction'),
              }}
            />
          )}

          {topics.length ? (
            <ul className="mt-8 flex flex-wrap gap-2">
              {topics.map((topic) => (
                <li key={topic}>
                  <Badge>{topic}</Badge>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Section>

      {related.docs.length > 1 ? (
        <Section tone="sunken">
          <h2 className="mb-6 text-xl">{t('related')}</h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {(applyScript(related.docs, locale, script) as Record<string, unknown>[])
              .filter((other) => String(other.slug) !== slug)
              .map((other) => (
                <li key={String(other.id)}>
                  <a
                    href={localePath(`/baza-znanja/${String(other.slug)}`, locale)}
                    className="block h-full rounded-[var(--radius)] border border-border bg-surface p-4 transition-colors hover:border-accent"
                  >
                    <span className="block font-medium">{String(other.title ?? '')}</span>
                    <span className="mt-1 block text-sm text-ink-body">
                      {String(other.summary ?? '')}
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
        path={`/baza-znanja/${slug}`}
        text={[String(row.title ?? ''), String(row.excerpt ?? '')].filter(Boolean).join(' ')}
      />
    </>
  );
}

function asRow(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}): Promise<Metadata> {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'baza-znanja')) return {};
  const row = await docBySlug('knowledgeBase', slug, locale, site);
  if (!row) return {};

  return pageMetadata({
    site,
    locale,
    path: `/baza-znanja/${slug}`,
    title: String(row.title ?? ''),
    description: typeof row.summary === 'string' ? row.summary : null,
    type: 'article',
    publishedAt: typeof row.date === 'string' ? row.date : null,
    updatedAt: changedAt(row),
    year: yearOf(row),
    seo: row.seo as Record<string, unknown> | undefined,
  });
}
