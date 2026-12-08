import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { PageHeading } from '@/components/content/page-heading';
import { TwoFactorManager, type TrustedDevice } from '@/components/auth/two-factor-manager';
import { currentViewer } from '@/lib/auth/viewer';
import { unusedCount } from '@/lib/auth/recovery';
import { payloadClient } from '@/lib/payload/client';
import { formatDate } from '@/lib/i18n/format';
import { localePath } from '@/lib/i18n/paths';
import { accountContext } from '../_lib';

export const dynamic = 'force-dynamic';

/** The reader's own second factor: codes, a new authenticator, devices. */
export default async function TwoFactorPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await accountContext(params);
  const viewer = await currentViewer();
  if (!viewer) redirect(`${localePath('/nalog/prijava', locale)}?dalje=%2Fnalog%2F2fa`);

  const query = await searchParams;
  const cameByRecovery = query.oporavak === '1';

  const payload = await payloadClient();
  const user = await payload.findByID({
    collection: 'users',
    id: String(viewer.id),
    depth: 0,
    overrideAccess: true,
    showHiddenFields: true,
  });

  const stored = Array.isArray((user as { recoveryCodes?: unknown }).recoveryCodes)
    ? (user as { recoveryCodes: { hash: string; usedAt?: string | null }[] }).recoveryCodes
    : [];
  // Expired trust is not shown: it is not trust any more, and a list of
  // dead devices is a list nobody reads.
  const raw = Array.isArray((user as { trustedDevices?: unknown }).trustedDevices)
    ? (user as { trustedDevices: TrustedDevice[] }).trustedDevices
    : [];
  const devices: TrustedDevice[] = raw
    .filter((entry) => new Date(entry.expiresAt).getTime() > new Date().getTime())
    .map((entry) => ({
      ...entry,
      trustedAt: formatDate(entry.trustedAt, locale),
      expiresAt: formatDate(entry.expiresAt, locale),
    }));

  const t = await getTranslations('auth');
  const account = await getTranslations('account');

  return (
    <div className="section">
      <div className="container-site">
        <p className="text-sm">
          <Link
            href={localePath('/nalog', locale)}
            className="text-accent-text underline underline-offset-4"
          >
            {account('title')}
          </Link>
        </p>
        <PageHeading className="mt-3">{account('twoFactor')}</PageHeading>
        <p className="mt-4 measure text-ink-body">
          {t('enrolledAt', {
            date: viewer.totpEnrolledAt ? formatDate(viewer.totpEnrolledAt, locale) : '—',
          })}
        </p>

        {cameByRecovery ? (
          <div className="mt-6 max-w-xl">
            <Alert tone="warning" role="status">
              <p>{t('recoveryUsedNotice')}</p>
            </Alert>
          </div>
        ) : null}

        <div className="mt-10">
          <TwoFactorManager
            devices={devices}
            codesLeft={unusedCount(stored)}
            accountHref={localePath('/nalog', locale)}
          />
        </div>
      </div>
    </div>
  );
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
