import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Beside } from '@/components/content/related-pages';
import { Section, SectionHeading } from '@/components/sections/section';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { listByCollection } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';
import { groupByLetter } from './_group';

export const revalidate = 3600;

/**
 * The glossary, grouped by first letter. Every term carries its one sentence
 * here, so the index is already useful without opening anything: that is the
 * point of rule 7, not a page of links.
 */
export default async function GlossaryIndex({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'recnik');
  const { script } = await requestContext();

  const t = await getTranslations('glossary');
  const found = await listByCollection('glossary', { site, locale, limit: 500, sort: 'term' });
  const rows = applyScript(found.docs, locale, script) as Record<string, unknown>[];
  const groups = groupByLetter(rows);

  return (
    <>
      <Section spacing="tight" centred>
        <SectionHeading heading={t('title')} intro={t('lead')} level={1} align="center" />
        {groups.length ? (
          <nav aria-label={t('letters')} className="mt-6 flex flex-wrap gap-2 text-sm">
            {groups.map(([letter]) => (
              <a
                key={letter}
                href={`#slovo-${letter}`}
                className="tap flex min-w-9 items-center justify-center rounded-[var(--radius-sm)] border border-border px-2 hover:border-accent"
              >
                {letter}
              </a>
            ))}
          </nav>
        ) : null}
      </Section>

      {groups.length ? (
        groups.map(([letter, terms]) => (
          <Section key={letter} spacing="tight" anchor={`slovo-${letter}`}>
            <h2 className="mb-4 font-heading text-xl text-accent-text">{letter}</h2>
            <dl className="grid gap-x-10 gap-y-5 md:grid-cols-2">
              {terms.map((term) => (
                <div key={String(term.id)}>
                  <dt className="font-medium">
                    <a
                      href={localePath(`/recnik/${String(term.slug)}`, locale)}
                      className="underline decoration-1 underline-offset-4 hover:text-accent-text hover:no-underline"
                    >
                      {String(term.term ?? '')}
                    </a>
                  </dt>
                  <dd className="mt-1 text-sm text-ink-body">{String(term.oneLiner ?? '')}</dd>
                </div>
              ))}
            </dl>
          </Section>
        ))
      ) : (
        <Section>
          <p className="text-ink-body">{t('empty')}</p>
        </Section>
      )}
      <Beside site={site} locale={locale} path="/recnik" />
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'recnik')) return {};
  const t = await getTranslations({ locale, namespace: 'glossary' });
  return pageMetadata({
    site,
    locale,
    path: '/recnik',
    title: t('title'),
    description: t('lead'),
  });
}
