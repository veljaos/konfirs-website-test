import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Prose } from '@/components/content/prose';
import { Section, SectionHeading } from '@/components/sections/section';
import { JsonLdScript } from '@/components/seo/json-ld';
import { formatDate } from '@/lib/i18n/format';
import { calendarDay } from '@/lib/time/day';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { docBySlug } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { termJsonLd } from '@/lib/seo/json-ld';
import { keepToLanguage } from '@/lib/i18n/available';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata, pageUrl } from '@/lib/seo/metadata';
import { Trail } from '@/components/content/trail';
import { payloadClient } from '@/lib/payload/client';
import { movedOrNotFound } from '@/lib/redirects';
import { isSiteKey } from '@/lib/site';
import { RelatedPages } from '@/components/content/related-pages';
import { pricedHere } from '@/lib/links/service-rows';
import { relatedFor } from '@/lib/search/related';

export const revalidate = 3600;

/**
 * One term. The sentence at the top is the definition rule 7 asks for: no
 * jargon inside it, and short enough to be a tooltip elsewhere on the site.
 */
export default async function GlossaryTerm({
  params,
}: {
  params: Promise<{ site: string; locale: string; term: string }>;
}) {
  const { site, locale, term } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'recnik');
  await keepToLanguage(site, locale, `/recnik/${term}`);
  const { script } = await requestContext();

  const found = await docBySlug('glossary', term, locale, site);
  if (!found) return movedOrNotFound(site, locale, `/recnik/${term}`);

  const row = applyScript(found, locale, script) as Record<string, unknown>;
  const t = await getTranslations('glossary');
  const name = String(row.term ?? '');

  /*
   * A related term that is still a draft is not a link.
   *
   * Round 8's crawl found "Bilans uspeha" pointing at "Bilans stanja",
   * which is one of the three terms waiting for Veljko to read them. The
   * relationship resolves whatever the status, so the status is checked
   * here: a term that a visitor cannot open is not offered to them.
   */
  const related = (Array.isArray(row.relatedTerms) ? row.relatedTerms : [])
    .map((entry) => entry as Record<string, unknown>)
    .filter((entry) => entry && typeof entry === 'object' && entry.term)
    .filter((entry) => entry._status !== 'draft');

  // A term that has a calculator says so. "Test samostalnosti" is the
  // reason: the article that used to explain it is gone, and what a reader
  // wants after the definition is to work out their own case.
  const calculators = (Array.isArray(row.calculators) ? row.calculators : [])
    .map((entry) => entry as Record<string, unknown>)
    .filter((entry) => entry && typeof entry === 'object' && entry.name && entry.slug)
    .filter((entry) => entry._status !== 'draft');

  const posts = (Array.isArray(row.posts) ? row.posts : [])
    .map((entry) => entry as Record<string, unknown>)
    .filter((entry) => entry && typeof entry === 'object' && entry.title && entry.slug)
    .filter((entry) => entry._status !== 'draft');

  // The structure every term has carried since round 7c. Each part is
  // optional on a term that does not need it, and nothing empty is drawn.
  const alsoCalled = (Array.isArray(row.alsoCalled) ? row.alsoCalled : [])
    .map((entry) => String((entry as Record<string, unknown>).text ?? '').trim())
    .filter(Boolean);

  const appearsIn = (Array.isArray(row.appearsIn) ? row.appearsIn : [])
    .map((entry) => entry as Record<string, unknown>)
    .filter((entry) => String(entry.what ?? '').trim() !== '');

  const definition = String(row.definition ?? '').trim();
  const legalBasis = String(row.legalBasis ?? '').trim();
  const payload = await payloadClient();
  const here = { site, locale, path: `/recnik/${term}` };
  const near = [
    ...(await pricedHere(payload, here)),
    ...(await relatedFor(payload, row, {
      ...here,
      text: `${String(row.term ?? '')} ${String(row.oneLiner ?? '')}`,
    })),
  ];
  const validFrom = typeof row.validFrom === 'string' ? row.validFrom : null;

  const url = pageUrl(`/recnik/${term}`, site, locale, script);

  return (
    <>
      <JsonLdScript
        data={termJsonLd({
          name,
          description: String(row.oneLiner ?? ''),
          url,
          set: { name: t('title'), url: pageUrl('/recnik', site, locale, script) },
        })}
      />
      <Trail site={site} locale={locale} path={`/recnik/${term}`} title={name} />

      <Section spacing="tight">
        <div className="mx-auto w-full max-w-[72ch]">
          <SectionHeading heading={name} level={1} />
          <p className="measure text-lg">{String(row.oneLiner ?? '')}</p>

          {definition ? (
            <div className="measure mt-6 flex flex-col gap-4 text-ink-body">
              {definition
                .split(/\n{2,}/)
                .map((part) => part.trim())
                .filter(Boolean)
                .map((part) => (
                  <p key={part.slice(0, 32)}>{part}</p>
                ))}
            </div>
          ) : null}

          {row.body ? (
            <div className="mt-8">
              <Prose content={row.body as never} />
            </div>
          ) : null}

          {alsoCalled.length ? (
            <section className="mt-10 border-t border-border pt-6">
              <h2 className="text-lg">{t('alsoCalled')}</h2>
              <p className="measure mt-3 text-sm text-ink-body">{alsoCalled.join(', ')}</p>
            </section>
          ) : null}

          {appearsIn.length || row.hasDeadline === true ? (
            <section className="mt-10 border-t border-border pt-6">
              <h2 className="text-lg">{t('appearsIn')}</h2>
              <ul className="mt-3 flex flex-col gap-2 text-sm">
                {appearsIn.map((entry) => {
                  const what = String(entry.what ?? '');
                  const href = String(entry.href ?? '').trim();
                  return (
                    <li key={what}>
                      {href ? (
                        <a
                          href={href.startsWith('/') ? localePath(href, locale) : href}
                          className="text-accent-text underline underline-offset-4"
                        >
                          {what}
                        </a>
                      ) : (
                        what
                      )}
                    </li>
                  );
                })}
                {row.hasDeadline === true ? (
                  <li>
                    <a
                      href={localePath('/kalendar-rokova', locale)}
                      className="text-accent-text underline underline-offset-4"
                    >
                      {t('deadlineLink')}
                    </a>
                  </li>
                ) : null}
              </ul>
            </section>
          ) : null}

          {related.length ? (
            <section className="mt-10 border-t border-border pt-6">
              <h2 className="text-lg">{t('related')}</h2>
              <ul className="mt-3 flex flex-col gap-2 text-sm">
                {related.map((entry) => (
                  <li key={String(entry.id)}>
                    <a
                      href={localePath(`/recnik/${String(entry.slug)}`, locale)}
                      className="text-accent-text underline underline-offset-4"
                    >
                      {String(entry.term)}
                    </a>
                    <span className="ms-2 text-ink-body">{String(entry.oneLiner ?? '')}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {calculators.length ? (
            <section className="border-border mt-10 border-t pt-6">
              <h2 className="text-lg">{t('calculators')}</h2>
              <ul className="mt-3 flex flex-col gap-2 text-sm">
                {calculators.map((entry) => (
                  <li key={String(entry.id)}>
                    <a
                      href={localePath(`/kalkulatori/${String(entry.slug)}`, locale)}
                      className="text-accent-text underline underline-offset-4"
                    >
                      {String(entry.name)}
                    </a>
                    {entry.answers ? (
                      <span className="text-ink-body ms-2">{String(entry.answers)}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {posts.length ? (
            <section className="border-border mt-10 border-t pt-6">
              <h2 className="text-lg">{t('posts')}</h2>
              <ul className="mt-3 flex flex-col gap-2 text-sm">
                {posts.map((entry) => (
                  <li key={String(entry.id)}>
                    <a
                      href={localePath(`/blog/${String(entry.slug)}`, locale)}
                      className="text-accent-text underline underline-offset-4"
                    >
                      {String(entry.title)}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {validFrom || legalBasis ? (
            <section className="border-border mt-10 border-t pt-6 text-sm text-ink-muted">
              {validFrom ? (
                <p>
                  {t('validFrom')}: {formatDate(calendarDay(validFrom), locale)}
                </p>
              ) : null}
              {legalBasis ? <p className="measure mt-1">{legalBasis}</p> : null}
            </section>
          ) : null}

          {near.length ? <RelatedPages items={near} site={site} locale={locale} /> : null}

          <p className="mt-10">
            <a
              href={localePath('/recnik', locale)}
              className="text-sm text-accent-text underline underline-offset-4"
            >
              {t('backToIndex')}
            </a>
          </p>
        </div>
      </Section>
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string; term: string }>;
}): Promise<Metadata> {
  const { site, locale, term } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'recnik')) return {};
  const row = await docBySlug('glossary', term, locale, site);
  if (!row) return {};

  return pageMetadata({
    site,
    locale,
    path: `/recnik/${term}`,
    title: String(row.term ?? ''),
    description: typeof row.oneLiner === 'string' ? row.oneLiner : null,
    seo: row.seo as Record<string, unknown> | undefined,
  });
}
