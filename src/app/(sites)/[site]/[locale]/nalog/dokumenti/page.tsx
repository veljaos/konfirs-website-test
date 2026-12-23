import type { Metadata } from 'next';
import Link from 'next/link';
import { Download } from 'lucide-react';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { PageHeading } from '@/components/content/page-heading';
import { canAccess, type AccessLevel } from '@/lib/access';
import { currentViewer } from '@/lib/auth/viewer';
import { formatDate } from '@/lib/i18n/format';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { accountContext } from '../_lib';

export const dynamic = 'force-dynamic';

/**
 * What this reader may download, and what they already have.
 *
 * The second half only exists for somebody who switched event tracking on.
 * Without that consent nothing was recorded, and the page says so rather
 * than showing an empty list that looks like a fault.
 */
export default async function DownloadsPage({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { site, locale } = await accountContext(params);
  const viewer = await currentViewer();
  if (!viewer) redirect(`${localePath('/nalog/prijava', locale)}?dalje=%2Fnalog%2Fdokumenti`);

  const t = await getTranslations('downloads');
  const account = await getTranslations('account');
  const payload = await payloadClient();

  const documents = await payload.find({
    collection: 'documents',
    where: { site: { equals: site }, _status: { equals: 'published' } },
    sort: 'title',
    locale,
    limit: 200,
    depth: 0,
    overrideAccess: true,
  });

  const rows = (documents.docs as unknown as RawDocument[]).filter((document) =>
    canAccess(viewer, { access: (document.access ?? 'public') as AccessLevel }),
  );

  const history = viewer.eventTrackingConsent
    ? await payload.find({
        collection: 'userEvents',
        where: {
          and: [{ user: { equals: viewer.id } }, { kind: { equals: 'document_downloaded' } }],
        },
        sort: '-at',
        limit: 50,
        depth: 0,
        overrideAccess: true,
      })
    : null;

  return (
    <div className="section">
      <div className="container-site">
        <PageHeading size="app">{account('downloads')}</PageHeading>
        <p className="mt-4 measure text-ink-body">{t('intro')}</p>

        <section className="mt-10">
          <h2 className="text-xl">{t('available')}</h2>
          {rows.length === 0 ? (
            <Alert tone="info" className="mt-4 max-w-prose">
              <p>{t('nothingYet')}</p>
            </Alert>
          ) : (
            <ul className="mt-4 flex flex-col">
              {rows.map((document) => (
                <li key={String(document.id)} className="border-b border-border py-4 last:border-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium">{document.title}</p>
                      {document.category ? (
                        <p className="text-sm text-ink-body">{document.category}</p>
                      ) : null}
                    </div>
                    <a
                      href={`/api/download/${String(document.id)}`}
                      className="shrink-0 text-accent-text underline underline-offset-4"
                    >
                      <Download className="me-1 inline size-4" aria-hidden />
                      {t('download')}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-12">
          <h2 className="text-xl">{t('history')}</h2>
          {history === null ? (
            <Alert tone="info" className="mt-4 max-w-prose">
              <p>{t('noConsent')}</p>
              <p className="mt-2">
                <Link
                  href={localePath('/nalog/podaci', locale)}
                  className="text-accent-text underline underline-offset-4"
                >
                  {account('data')}
                </Link>
              </p>
            </Alert>
          ) : history.docs.length === 0 ? (
            <p className="mt-4 text-ink-body">{t('historyEmpty')}</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2">
              {(history.docs as unknown as RawEvent[]).map((event) => (
                <li key={String(event.id)} className="flex flex-wrap gap-x-4 text-sm">
                  <span className="text-ink-body tabular-nums">
                    {event.at ? formatDate(event.at, locale) : ''}
                  </span>
                  <span className="min-w-0 break-all">{event.path ?? ''}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <p className="mt-12">
          <Link
            href={localePath('/nalog', locale)}
            className="text-accent-text underline underline-offset-4"
          >
            {account('overview')}
          </Link>
        </p>
      </div>
    </div>
  );
}

interface RawDocument {
  id?: number | string;
  title?: string;
  category?: string | null;
  access?: string;
}

interface RawEvent {
  id?: number | string;
  at?: string;
  path?: string | null;
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
