import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { PageHeading } from '@/components/content/page-heading';
import { SignInForm } from '@/components/auth/sign-in-form';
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
    <div className="section">
      <div className="container-site">
        <div className="mx-auto max-w-md">
          <PageHeading>{t('loginTitle')}</PageHeading>
          <p className="mt-4 text-ink-body">{t('whyTwoFactor')}</p>

          <div className="mt-8">
            <SignInForm next={next} />
          </div>

          <p className="mt-6 text-sm">
            <Link
              href={localePath('/nalog/lozinka', locale)}
              className="text-accent underline underline-offset-4"
            >
              {t('forgotPassword')}
            </Link>
          </p>
          <p className="mt-2 text-sm text-ink-body">
            {t('noAccount')}{' '}
            <Link
              href={localePath('/nalog/registracija', locale)}
              className="text-accent underline underline-offset-4"
            >
              {t('register')}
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
    ...pageMetadata({ site, locale, path: '/nalog/prijava', title: t('loginTitle') }),
    robots: { index: false, follow: false },
  };
}
