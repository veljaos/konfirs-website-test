import type { Metadata } from 'next';
import { AuthPanel, AuthTitle } from '@/components/auth/auth-panel';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { SignInForm } from '@/components/auth/sign-in-form';
import { PasskeySignIn } from '@/components/auth/passkey-sign-in';
import { currentViewer } from '@/lib/auth/viewer';
import { safeNext } from '@/lib/auth/session';
import { localePath } from '@/lib/i18n/paths';
import { pageMetadata } from '@/lib/seo/metadata';
import { isLocale } from '@/lib/i18n/locales';
import { isSiteKey } from '@/lib/site';
import { serves } from '@/lib/routes';
import { accountContext } from '../_lib';

export const dynamic = 'force-dynamic';

export default async function SignInPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await accountContext(params);
  const query = await searchParams;
  const t = await getTranslations('auth');

  const next = safeNext(typeof query.dalje === 'string' ? query.dalje : null);
  if (await currentViewer()) redirect(localePath(next, locale));

  return (
    <AuthPanel>
      <AuthTitle lead={t('loginLead')}>{t('loginTitle')}</AuthTitle>
      <SignInForm next={next} forgotHref={localePath('/nalog/lozinka', locale)} />
      <PasskeySignIn next={localePath(next, locale)} />
      <p className="text-small text-ink-body mt-6">
        {t('noAccount')}{' '}
        <Link
          href={localePath('/nalog/registracija', locale)}
          className="text-accent-text underline underline-offset-4"
        >
          {t('register')}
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
    ...(await pageMetadata({ site, locale, path: '/nalog/prijava', title: t('loginTitle') })),
    robots: { index: false, follow: false },
  };
}
