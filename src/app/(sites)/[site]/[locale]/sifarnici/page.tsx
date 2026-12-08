import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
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
      <Section spacing="tight">
        <SectionHeading heading={t('title')} intro={t('lead')} level={1} />
      </Section>

      <Section spacing="tight">
        {lists.length === 0 ? (
          <Alert tone="info" className="measure">
            <p>{t('empty')}</p>
          </Alert>
        ) : (
          <ul className="grid list-none gap-4 p-0 md:grid-cols-2">
            {lists.map((list) => {
              const slug = String(list.slug ?? '');
              const rows = parseTable(typeof list.data === 'string' ? list.data : '').rows.length;
              const authority = typeof list.authority === 'string' ? list.authority : '';
              const validFrom = typeof list.validFrom === 'string' ? list.validFrom : '';
              return (
                <li key={slug}>
                  <a
                    href={localePath(`/sifarnici/${slug}`, locale)}
                    className="border-border bg-surface hover:border-accent block h-full rounded-[var(--radius-lg)] border p-5 no-underline"
                  >
                    <span className="font-heading text-ink block">{String(list.name ?? '')}</span>
                    {typeof list.intro === 'string' && list.intro ? (
                      <span className="text-small text-ink-body mt-1 block">{list.intro}</span>
                    ) : null}
                    <span className="text-caption text-ink-muted mt-3 block">
                      {t('rows', { count: rows })}
                      {authority ? ` · ${t('authority', { name: authority })}` : ''}
                      {validFrom ? ` · ${t('validFrom', { date: formatDate(validFrom) })}` : ''}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </Section>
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
