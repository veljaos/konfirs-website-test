import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { PageHeading } from '@/components/content/page-heading';
import { RecoveryForm } from '@/components/auth/recovery-form';
import { PENDING_COOKIE, readPending } from '@/lib/auth/session';
import { localePath } from '@/lib/i18n/paths';
import { accountContext } from '../../_lib';

export const dynamic = 'force-dynamic';

export default async function RecoveryPage({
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
  if (!pending || pending.stage !== 'code') redirect(localePath('/nalog/prijava', locale));

  const t = await getTranslations('auth');

  return (
    <div className="section">
      <div className="container-site">
        <div className="mx-auto max-w-md">
          <PageHeading>{t('recoveryTitle')}</PageHeading>
          <p className="mt-4 text-ink-body">{t('recoveryBody')}</p>

          <div className="mt-8">
            <RecoveryForm />
          </div>

          <p className="mt-6 text-sm">
            <Link
              href={localePath('/nalog/prijava/kod', locale)}
              className="text-accent underline underline-offset-4"
            >
              {t('backToCode')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
