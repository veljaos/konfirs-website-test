import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageHeading } from '@/components/content/page-heading';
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
    <div className="section">
      <div className="container-site">
        <div className="mx-auto max-w-md">
          <PageHeading>{token ? t('resetTitle') : t('forgotTitle')}</PageHeading>
          <p className="mt-4 text-ink-body">{token ? t('resetBody') : t('forgotBody')}</p>

          <div className="mt-8">
            {token ? (
              <ResetForm token={token} signInHref={localePath('/nalog/prijava', locale)} />
            ) : (
              <ForgotForm />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
