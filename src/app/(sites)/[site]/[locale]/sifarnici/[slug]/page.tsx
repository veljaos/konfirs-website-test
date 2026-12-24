import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Section, SectionHeading } from '@/components/sections/section';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { CopyLink } from '@/components/ui/copy-link';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { filterRows, parseTable } from '@/lib/codelists/parse';
import { formatDate } from '@/lib/i18n/format';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript, renderScript } from '@/lib/i18n/script';
import { docBySlug } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { Trail } from '@/components/content/trail';
import { movedOrNotFound } from '@/lib/redirects';
import { isSiteKey, siteOrigin } from '@/lib/site';
import { Related } from '@/components/content/related-pages';

/**
 * One code list: what it is, where it came from, every row, and the three
 * addresses a program can read it at.
 *
 * The search is a plain GET form. It runs on the server over rows already
 * in memory, so it works with JavaScript switched off, the result has an
 * address of its own that can be sent to somebody, and a list of six
 * hundred rows does not have to be shipped to the browser to be searched.
 */
export const revalidate = 3600;

export default async function CodeListPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'sifarnici');

  const found = await docBySlug('code-lists', slug, locale, site);
  if (!found) return movedOrNotFound(site, locale, `/sifarnici/${slug}`);

  const { script } = await requestContext();
  const row = applyScript(found, locale, script) as Record<string, unknown>;
  const t = await getTranslations('codeLists');

  const query = await searchParams;
  const asked = (Array.isArray(query.q) ? query.q[0] : query.q) ?? '';

  // Searched as they are stored, and written in the reader's script below.
  const table = parseTable(typeof found.data === 'string' ? found.data : '');
  const rows = filterRows(table, asked);
  // A cell with a small letter in it is words, and words are read. One made
  // of capitals and figures is a code, and a code is the same everywhere.
  const inWords = (cell: string) =>
    /\p{Ll}/u.test(cell) ? renderScript(cell, locale, script) : cell;

  const name = String(row.name ?? '');
  const authority = typeof row.authority === 'string' ? row.authority : '';
  const authorityUrl = typeof row.authorityUrl === 'string' ? row.authorityUrl : '';
  const validFrom = typeof row.validFrom === 'string' ? row.validFrom : '';
  const note = typeof row.note === 'string' ? row.note : '';
  const self = localePath(`/sifarnici/${slug}`, locale);
  const origin = siteOrigin(site);

  return (
    <>
      <Trail site={site} locale={locale} path={`/sifarnici/${slug}`} title={name} />
      <Section spacing="tight">
        <SectionHeading
          heading={name}
          intro={typeof row.intro === 'string' ? row.intro : null}
          level={1}
        />
        <p className="text-small text-ink-muted mt-3">
          {authority ? t('authority', { name: authority }) : ''}
          {validFrom
            ? `${authority ? ' · ' : ''}${t('validFrom', { date: formatDate(validFrom) })}`
            : ''}
          {authorityUrl ? (
            <>
              {' · '}
              <a href={authorityUrl} className="text-accent-text" rel="nofollow noopener">
                {t('sourceLink')}
              </a>
            </>
          ) : null}
        </p>
      </Section>

      {note ? (
        <Section spacing="tight">
          <Alert tone="info" className="measure">
            <p className="font-semibold">{t('noteHeading')}</p>
            <p>{note}</p>
          </Alert>
        </Section>
      ) : null}

      <Section spacing="tight">
        <form method="get" action={self} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-ink-body">{t('searchLabel')}</span>
            <input
              type="search"
              name="q"
              defaultValue={asked}
              className="border-border-control bg-surface text-ink h-11 w-64 max-w-full rounded-[var(--radius-md)] border px-3"
            />
          </label>
          <Button type="submit" variant="secondary">
            {t('searchButton')}
          </Button>
          {asked ? (
            <a href={self} className="text-accent-text tap inline-flex items-center text-sm">
              {t('clear')}
            </a>
          ) : null}
        </form>

        <p className="text-small text-ink-muted mt-4">
          {asked
            ? t('found', { count: rows.length, total: table.rows.length })
            : t('rows', { count: table.rows.length })}
        </p>

        <div className="mt-4">
          {table.rows.length === 0 ? (
            <Alert tone="info" className="measure">
              <p>{t('emptyList')}</p>
            </Alert>
          ) : rows.length === 0 ? (
            <Alert tone="info" className="measure">
              <p>{t('noMatch')}</p>
            </Alert>
          ) : (
            <Table caption={name} className="min-w-[32rem]">
              <THead>
                <TR>
                  {table.columns.map((column) => (
                    <TH key={column}>{renderScript(column, locale, script)}</TH>
                  ))}
                </TR>
              </THead>
              <TBody>
                {rows.map((cells, index) => (
                  <TR key={`${cells[0] ?? ''}-${String(index)}`}>
                    {cells.map((cell, cellIndex) => (
                      <TD key={table.columns[cellIndex] ?? String(cellIndex)}>{inWords(cell)}</TD>
                    ))}
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </div>
      </Section>

      <Section tone="sunken">
        <h2 className="font-heading text-h4">{t('downloadHeading')}</h2>
        <p className="measure text-ink-body mt-2">{t('downloadLead')}</p>
        <div className="mt-4 flex flex-col gap-3">
          {(['json', 'xml', 'csv'] as const).map((format) => (
            <CopyLink
              key={format}
              value={`${origin}/sifarnici.${format}?lista=${slug}`}
              label={t('downloadCopy')}
              copiedLabel={t('downloadCopied')}
              openLabel={t('downloadOpen')}
            />
          ))}
        </div>
        <p className="text-small text-ink-muted measure mt-4">
          {t('downloadNote', {
            separator: 'razdvojnik',
            decimal: 'decimala',
            header: 'zaglavlje',
            bom: 'bom',
          })}
        </p>
        <p className="text-small text-ink-muted mt-2">
          {t('allLists')}
          <code className="font-mono">{`${origin}/sifarnici.json`}</code>
        </p>
      </Section>
      <Related
        row={row}
        site={site}
        locale={locale}
        path={`/sifarnici/${slug}`}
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
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'sifarnici')) return {};
  const row = await docBySlug('code-lists', slug, locale, site);
  if (!row) return {};

  return pageMetadata({
    site,
    locale,
    path: `/sifarnici/${slug}`,
    title: String(row.name ?? ''),
    description: typeof row.intro === 'string' ? row.intro : null,
    seo: row.seo as Record<string, unknown> | undefined,
  });
}
