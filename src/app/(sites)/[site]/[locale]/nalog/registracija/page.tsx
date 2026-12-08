import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { PageHeading } from '@/components/content/page-heading';
import { RegisterForm } from '@/components/auth/register-form';
import { currentViewer } from '@/lib/auth/viewer';
import { localePath } from '@/lib/i18n/paths';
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
  const { locale } = await accountContext(params);
  if (await currentViewer()) redirect(localePath('/nalog', locale));
  const t = await getTranslations('auth');

  return (
    <div className="section">
      <div className="container-site">
        <div className="mx-auto max-w-md">
          <PageHeading>{t('registerTitle')}</PageHeading>

          <div className="mt-8">
            <RegisterForm locale={locale} privacyHref={localePath('/pravno/privatnost', locale)} />
          </div>

          <p className="mt-6 text-sm text-ink-body">
            {t('haveAccount')}{' '}
            <Link
              href={localePath('/nalog/prijava', locale)}
              className="text-accent underline underline-offset-4"
            >
              {t('signIn')}
            </Link>
          </p>
        </div>
      </div>
    </div>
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
    ...pageMetadata({ site, locale, path: '/nalog/registracija', title: t('registerTitle') }),
    robots: { index: false, follow: false },
  };
}
