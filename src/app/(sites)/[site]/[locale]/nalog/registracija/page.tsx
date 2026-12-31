import type { Metadata } from 'next';
import { AuthPanel, AuthTitle } from '@/components/auth/auth-panel';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { RegisterForm } from '@/components/auth/register-form';
import { currentViewer } from '@/lib/auth/viewer';
import { localePath, legalUrl, privacyUrl } from '@/lib/i18n/paths';
import { isLocale } from '@/lib/i18n/locales';
import { pageMetadata } from '@/lib/seo/metadata';
import { serves } from '@/lib/routes';
import { isSiteKey } from '@/lib/site';
import { accountContext } from '../_lib';

export const dynamic = 'force-dynamic';

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { site, locale } = await accountContext(params);
  if (await currentViewer()) redirect(localePath('/nalog', locale));
  const t = await getTranslations('auth');

  return (
    <AuthPanel>
      <AuthTitle lead={t('loginLead')}>{t('registerTitle')}</AuthTitle>
      <RegisterForm
        locale={locale}
        privacyHref={privacyUrl(site)}
        termsHref={legalUrl('/pravno/uslovi', site)}
      />
      <p className="text-small text-ink-body mt-6">
        {t('haveAccount')}{' '}
        <Link
          href={localePath('/nalog/prijava', locale)}
          className="text-accent-text underline underline-offset-4"
        >
          {t('signIn')}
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
    ...(await pageMetadata({
      site,
      locale,
      path: '/nalog/registracija',
      title: t('registerTitle'),
    })),
    robots: { index: false, follow: false },
  };
}
