import type { Metadata } from 'next';
import Link from 'next/link';
import { Download } from 'lucide-react';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ConsentsForm } from '@/components/account/consents-form';
import { DeletionForm } from '@/components/account/deletion-form';
import { PageHeading } from '@/components/content/page-heading';
import { currentViewer } from '@/lib/auth/viewer';
import { formatDate } from '@/lib/i18n/format';
import { localePath } from '@/lib/i18n/paths';
import { DEADLINE_PROFILES, type DeadlineProfile } from '@/lib/deadlines';
import { payloadClient } from '@/lib/payload/client';
import { accountContext } from '../_lib';

export const dynamic = 'force-dynamic';

/**
 * What we hold, what the reader has said yes to, and how to make it stop.
 *
 * The three things on this page are the three a person is owed about their
 * own data: see it, change what is optional, and ask for it to go.
 */
export default async function DataPage({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { locale } = await accountContext(params);
  const viewer = await currentViewer();
  if (!viewer) redirect(`${localePath('/nalog/prijava', locale)}?dalje=%2Fnalog%2Fpodaci`);

  const t = await getTranslations('data');
  const account = await getTranslations('account');
  const deadlines = await getTranslations('deadlines');
  const payload = await payloadClient();

  const row = (await payload.findByID({
    collection: 'users',
    id: viewer.id,
    depth: 0,
    overrideAccess: true,
  })) as unknown as { newsletter?: boolean | null; deletionRequestedAt?: string | null };

  const requestedAt = row.deletionRequestedAt ? formatDate(row.deletionRequestedAt, locale) : null;

  return (
    <div className="section">
      <div className="container-site">
        <PageHeading size="app">{account('data')}</PageHeading>
        <p className="mt-4 measure text-ink-body">{t('intro')}</p>

        <section className="mt-10">
          <h2 className="text-xl">{t('copyTitle')}</h2>
          <p className="mt-3 measure text-ink-body">{t('copyBody')}</p>
          <p className="mt-4">
            {/* A file, not a page: next/link would prefetch a download and
                the route sets its own content-disposition. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/api/moji-podaci" className="text-accent-text underline underline-offset-4">
              <Download className="me-1 inline size-4" aria-hidden />
              {t('copyAction')}
            </a>
          </p>
        </section>

        <section className="mt-12">
          <h2 className="text-xl">{t('consentsTitle')}</h2>
          <p className="mt-3 measure text-ink-body">{t('consentsBody')}</p>
          <div className="max-w-prose">
            <ConsentsForm
              newsletter={Boolean(row.newsletter)}
              tracking={viewer.eventTrackingConsent}
              showDeadlines={viewer.showDeadlines}
              deadlineProfile={viewer.deadlineProfile}
              profiles={DEADLINE_PROFILES.map((value) => ({
                value,
                label: deadlines(PROFILE_KEYS[value]),
              }))}
            />
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-xl">{t('deleteTitle')}</h2>
          <p className="mt-3 measure text-ink-body">{t('deleteBody')}</p>
          <DeletionForm requestedAt={requestedAt} />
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

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** The calendar's profiles, as the calendar already names them. */
const PROFILE_KEYS: Record<DeadlineProfile, string> = {
  pausalac: 'profilePausalac',
  'preduzetnik-knjige': 'profilePreduzetnikKnjige',
  doo: 'profileDoo',
  employer: 'profileEmployer',
  vat: 'profileVat',
};
