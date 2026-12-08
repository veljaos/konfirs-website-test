import Link from 'next/link';
import type { Metadata } from 'next';
import { AuthPanel, AuthTitle } from '@/components/auth/auth-panel';
import { getTranslations } from 'next-intl/server';
import { ForgotForm } from '@/components/auth/forgot-form';
import { ResetForm } from '@/components/auth/reset-form';
import { localePath } from '@/lib/i18n/paths';
import { accountContext } from '../_lib';

export const dynamic = 'force-dynamic';

/**
 * One address for both halves of a password reset: without a token it asks
 * for the address, with one it sets the password. Payload's mail carries the
 * token as `?token=`, and a reader who follows that link should not have to
 * understand that there were two pages.
 */
export default async function PasswordPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await accountContext(params);
  const query = await searchParams;
  const token = typeof query.token === 'string' ? query.token : null;
  const t = await getTranslations('auth');

  return (
    <AuthPanel>
      <AuthTitle lead={token ? t('resetBody') : t('forgotBody')}>
        {token ? t('resetTitle') : t('forgotTitle')}
      </AuthTitle>
      {token ? (
        <ResetForm token={token} signInHref={localePath('/nalog/prijava', locale)} />
      ) : (
        <ForgotForm />
      )}
      <p className="text-small mt-6">
        <Link
          href={localePath('/nalog/prijava', locale)}
          className="text-ink-body underline underline-offset-4"
        >
          {t('backToSignIn')}
        </Link>
      </p>
    </AuthPanel>
  );
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
