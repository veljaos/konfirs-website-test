import type { Metadata } from 'next';
import { AuthPanel, AuthTitle } from '@/components/auth/auth-panel';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { CodeForm } from '@/components/auth/code-form';
import { PENDING_COOKIE, readPending } from '@/lib/auth/session';
import { localePath } from '@/lib/i18n/paths';
import { accountContext } from '../../_lib';
import { pendingUserRoles } from '../_pending';

export const dynamic = 'force-dynamic';

/** The second step of signing in. Reached only with a pending login. */
export default async function CodePage({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { locale } = await accountContext(params);
  const store = await cookies();
  const pending = readPending(
    store.get(PENDING_COOKIE)?.value,
    process.env.PAYLOAD_SECRET ?? 'development-secret',
  );
  if (!pending) redirect(localePath('/nalog/prijava', locale));
  if (pending.stage === 'enrol') redirect(localePath('/nalog/prijava/postavljanje', locale));
  if (pending.stage === 'done') redirect(localePath('/nalog', locale));

  const t = await getTranslations('auth');
  const { canTrustDevice } = await pendingUserRoles(pending.userId);

  return (
    <AuthPanel>
      <AuthTitle lead={t('twoFactorBody')}>{t('twoFactorTitle')}</AuthTitle>
      <CodeForm canTrustDevice={canTrustDevice} />
      <p className="text-small mt-6 flex flex-wrap justify-between gap-3">
        <Link
          href={localePath('/nalog/prijava', locale)}
          className="text-ink-body underline underline-offset-4"
        >
          {t('backToSignIn')}
        </Link>
        <Link
          href={localePath('/nalog/prijava/oporavak', locale)}
          className="text-accent-text underline underline-offset-4"
        >
          {t('useRecovery')}
        </Link>
      </p>
    </AuthPanel>
  );
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
