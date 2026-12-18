import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { AccountCard } from '@/components/account/card';
import { ChangePasswordForm } from '@/components/auth/change-password';
import { PasskeyList, type PasskeyRow } from '@/components/auth/passkey-list';
import { PageHeading } from '@/components/content/page-heading';
import { RecoveryCodesSection } from '@/components/auth/recovery-codes-section';
import { ReEnrolSection } from '@/components/auth/re-enrol-section';
import { TrustedDeviceList, type TrustedDevice } from '@/components/auth/trusted-devices';
import { currentViewer } from '@/lib/auth/viewer';
import { passkeysOf } from '@/lib/auth/passkeys';
import { unusedCount } from '@/lib/auth/recovery';
import { payloadClient } from '@/lib/payload/client';
import { localePath } from '@/lib/i18n/paths';
import { formatDate } from '@/lib/i18n/format';
import { accountContext } from '../_lib';

export const dynamic = 'force-dynamic';

/**
 * "Bezbednost": everything about how this person gets into their account.
 *
 * It used to be three pages — this one, `/nalog/2fa` and `/nalog/lozinka` —
 * with no page listing them, so the answer to "is my authenticator set up"
 * was in one place and "do I have a passkey" in another. Now it is one
 * page, one card per thing, each card saying in its corner whether it is on.
 *
 * The two old addresses still work and send a reader here. `/nalog/lozinka`
 * with a token in the address does not: that is the link in a password
 * reset mail, and it belongs to somebody who cannot sign in at all.
 */
/**
 * The devices whose trust has not run out, with their dates written.
 *
 * Expired trust is not trust any more, and a list of dead devices is a
 * list nobody reads. In a function of its own because reading the clock is
 * not something a component may do while it renders.
 */
function stillTrusted(raw: TrustedDevice[], locale: Parameters<typeof formatDate>[1]) {
  const now = Date.now();
  return raw
    .filter((entry) => new Date(entry.expiresAt).getTime() > now)
    .map((entry) => ({
      ...entry,
      trustedAt: formatDate(entry.trustedAt, locale),
      expiresAt: formatDate(entry.expiresAt, locale),
    }));
}

export default async function SecurityPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await accountContext(params);
  const viewer = await currentViewer();
  if (!viewer) redirect(`${localePath('/nalog/prijava', locale)}?dalje=%2Fnalog%2Fbezbednost`);

  const t = await getTranslations('auth');
  const query = await searchParams;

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
  const codesLeft = unusedCount(stored);

  const raw = Array.isArray((user as { trustedDevices?: unknown }).trustedDevices)
    ? (user as { trustedDevices: TrustedDevice[] }).trustedDevices
    : [];
  const devices = stillTrusted(raw, locale);

  const keys = await passkeysOf(viewer.id);
  const passkeys: PasskeyRow[] = keys.map((row) => ({
    id: Number(row.id),
    name: String(row.name ?? ''),
    createdAt: formatDate(String(row.createdAt ?? ''), locale),
    lastUsedAt: row.lastUsedAt ? formatDate(String(row.lastUsedAt), locale) : null,
  }));

  const accountHref = localePath('/nalog', locale);

  return (
    <div className="section">
      <div className="container-site">
        <PageHeading size="app">{t('securityTitle')}</PageHeading>

        {query.oporavak === '1' ? (
          <p
            role="status"
            className="border-warning bg-warning-soft measure mt-6 rounded-[var(--radius)] border p-4"
          >
            {t('recoveryUsedNotice')}
          </p>
        ) : null}

        <div className="mt-8 flex flex-col gap-6">
          <AccountCard title={t('changePassword')} lead={t('securityPasswordLead')}>
            <div className="max-w-sm">
              <ChangePasswordForm />
            </div>
          </AccountCard>

          <AccountCard
            title={t('twoFactorTitle')}
            lead={t('securityTotpLead')}
            status={viewer.totpEnrolledAt ? t('statusOn') : t('statusOff')}
            tone={viewer.totpEnrolledAt ? 'on' : 'off'}
          >
            <p className="text-ink-body text-sm">
              {t('enrolledAt', {
                date: viewer.totpEnrolledAt ? formatDate(viewer.totpEnrolledAt, locale) : '',
              })}
            </p>
            <div className="mt-5 max-w-sm">
              <ReEnrolSection accountHref={accountHref} />
            </div>
          </AccountCard>

          <AccountCard
            title={t('passkeysTitle')}
            lead={t('securityPasskeysLead')}
            status={passkeys.length ? t('statusOn') : t('statusOff')}
            tone={passkeys.length ? 'on' : 'off'}
          >
            <PasskeyList passkeys={passkeys} canRemoveAll />
            {/* The one sentence somebody wants before they put their face
                or their fingerprint anywhere near a website. It was written
                for this card, and a rewrite of the card dropped it. */}
            <p className="text-ink-muted mt-4 text-sm">{t('passkeyPrivacy')}</p>
            <p className="text-ink-muted mt-2 text-sm">{t('passkeyFallback')}</p>
          </AccountCard>

          <AccountCard
            title={t('recoveryCodesTitle')}
            lead={t('securityCodesLead')}
            status={t('statusCount', { count: codesLeft })}
            tone={codesLeft > 0 ? 'on' : 'off'}
          >
            <div className="max-w-sm">
              <RecoveryCodesSection accountHref={accountHref} />
            </div>
          </AccountCard>

          <AccountCard
            title={t('trustedDevices')}
            lead={t('securitySessionsLead')}
            status={String(devices.length)}
          >
            <TrustedDeviceList devices={devices} />
          </AccountCard>
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: false } };
}
