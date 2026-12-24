import Link from 'next/link';
import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { AuthPanel, AuthTitle } from '@/components/auth/auth-panel';
import { getTranslations } from 'next-intl/server';
import { ForgotForm } from '@/components/auth/forgot-form';
import { ResetForm } from '@/components/auth/reset-form';
import { currentViewer } from '@/lib/auth/viewer';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';
import { accountContext } from '../_lib';

export const dynamic = 'force-dynamic';

/**
 * A password reset, which is not the same thing as changing a password.
 *
 * With a token in the address this is the link out of a reset mail: the
 * form that sets a new password. Without one it asks for an address, which
 * is what somebody who cannot sign in needs.
 *
 * A person who is already signed in and lands here wanted to change their
 * password, not reset it, so they are sent to Bezbednost where that card
 * is. They are not sent there with a token in hand: that link belongs to
 * somebody who cannot sign in at all, and it has to work whoever follows
 * it.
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

  if (!token && (await currentViewer())) {
    permanentRedirect(localePath('/nalog/bezbednost', locale));
  }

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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'nalog')) return {};
  const t = await getTranslations({ locale, namespace: 'auth' });
  return {
    ...(await pageMetadata({ site, locale, path: '/nalog/lozinka', title: t('forgotTitle') })),
    robots: { index: false, follow: false },
  };
}
