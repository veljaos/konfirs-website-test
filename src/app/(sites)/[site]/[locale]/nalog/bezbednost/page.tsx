import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { PasskeyList, type PasskeyRow } from '@/components/auth/passkey-list';
import { currentViewer } from '@/lib/auth/viewer';
import { passkeysOf } from '@/lib/auth/passkeys';
import { localePath } from '@/lib/i18n/paths';
import { formatDate } from '@/lib/i18n/format';
import { accountContext } from '../_lib';

export const dynamic = 'force-dynamic';

/**
 * "Bezbednost": how this person gets into their account.
 *
 * A passkey is the fingerprint, the face or the screen lock of a device
 * they already carry. The sentence on this page is the one people actually
 * worry about, and it is true: the device checks them and signs; the site
 * never sees any of it.
 */
export default async function SecurityPage({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { locale } = await accountContext(params);
  const t = await getTranslations('auth');
  const viewer = await currentViewer();
  if (!viewer) redirect(localePath('/nalog/prijava', locale));

  const keys = await passkeysOf(viewer.id);
  const rows: PasskeyRow[] = keys.map((row) => ({
    id: Number(row.id),
    name: String(row.name ?? ''),
    createdAt: formatDate(String(row.createdAt ?? ''), locale),
    lastUsedAt: row.lastUsedAt ? formatDate(String(row.lastUsedAt), locale) : null,
  }));

  // The site's own container, as every other page of the account has. Without
  // it the text touched both edges of a phone.
  return (
    <div className="section">
      <div className="container-site">
        <div className="measure flex flex-col gap-8">
          <div>
            <h1 className="text-3xl">{t('securityTitle')}</h1>
            <p className="text-ink-body mt-2">{t('passkeyLead')}</p>
            <p className="text-ink-body mt-2">{t('passkeyPrivacy')}</p>
          </div>

          <PasskeyList passkeys={rows} canRemoveAll />

          <p className="text-small text-ink-muted">{t('passkeyFallback')}</p>
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: false } };
}
