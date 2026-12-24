import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Beside } from '@/components/content/related-pages';
import { LibraryCard } from '@/components/library/library-card';
import { Section, SectionHeading } from '@/components/sections/section';
import { Alert } from '@/components/ui/alert';
import { formatDate } from '@/lib/i18n/format';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { parseTable } from '@/lib/codelists/parse';
import { listByCollection } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';

/**
 * Every code list we publish.
 *
 * The row count is read by parsing each list, which is cheap next to
 * fetching them and is the one number that tells a reader whether the list
 * they want is really here or is still a stub.
 */
export const revalidate = 3600;

export default async function CodeListsPage({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'sifarnici');

  const { script } = await requestContext();
  const t = await getTranslations('codeLists');
  const found = await listByCollection('code-lists', { site, locale, limit: 200, sort: 'name' });
  const lists = applyScript(found.docs, locale, script) as Record<string, unknown>[];

  return (
    <>
      <Section spacing="tight" centred>
        <SectionHeading heading={t('title')} intro={t('lead')} level={1} align="center" />
      </Section>

      <Section spacing="tight">
        {lists.length === 0 ? (
          <Alert tone="info" className="measure">
            <p>{t('empty')}</p>
          </Alert>
        ) : (
          // The same card as the calculators and the documents: the
          // libraries are one list of things with different nouns in them,
          // and they drifted apart every round until they were written once.
          <ul className="grid list-none gap-6 p-0 md:grid-cols-2 lg:grid-cols-3">
            {lists.map((list) => {
              const slug = String(list.slug ?? '');
              const rows = parseTable(typeof list.data === 'string' ? list.data : '').rows.length;
              const authority = typeof list.authority === 'string' ? list.authority : '';
              const validFrom = typeof list.validFrom === 'string' ? list.validFrom : '';
              return (
                <LibraryCard
                  key={slug}
                  lead={t('rows', { count: rows })}
                  title={String(list.name ?? '')}
                  href={localePath(`/sifarnici/${slug}`, locale)}
                  category={authority || null}
                  open={t('open')}
                  rows={[
                    ...(typeof list.intro === 'string' && list.intro
                      ? [{ label: t('whatItIs'), value: list.intro }]
                      : []),
                    ...(validFrom
                      ? [{ label: t('validFromShort'), value: formatDate(validFrom, locale) }]
                      : []),
                  ]}
                />
              );
            })}
          </ul>
        )}
      </Section>
      <Beside site={site} locale={locale} path="/sifarnici" />
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'sifarnici')) return {};
  const t = await getTranslations({ locale, namespace: 'codeLists' });
  return pageMetadata({
    site,
    locale,
    path: '/sifarnici',
    title: t('title'),
    description: t('lead'),
  });
}
