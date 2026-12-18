import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { PageHeading } from '@/components/content/page-heading';
import { payloadClient } from '@/lib/payload/client';
import { localePath } from '@/lib/i18n/paths';
import { accountContext } from '../_lib';

export const dynamic = 'force-dynamic';

/**
 * The address is confirmed here rather than at Payload's own endpoint, so
 * that the reader ends up in the site and is told what the next step is.
 *
 * It is a page rather than a form because the link in the mail is a GET and
 * the only thing it carries is a token nobody else has. Verifying twice is
 * not an error worth showing: the second visit says the same thing.
 */
export default async function VerifyPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await accountContext(params);
  const query = await searchParams;
  const token = typeof query.token === 'string' ? query.token : '';
  const t = await getTranslations('auth');

  let done = false;
  if (token) {
    try {
      const payload = await payloadClient();
      done = await payload.verifyEmail({ collection: 'users', token });
    } catch {
      done = false;
    }
  }

  return (
    <div className="section">
      <div className="container-site">
        <div className="mx-auto max-w-md">
          <PageHeading size="app">{t('verifyEmailTitle')}</PageHeading>

          <div className="mt-8">
            {done ? (
              <Alert tone="success" role="status">
                <p>{t('verifyEmailDone')}</p>
              </Alert>
            ) : (
              <Alert tone="danger" role="alert">
                <p>{t('verifyEmailFailed')}</p>
              </Alert>
            )}
          </div>

          <p className="mt-6">
            <Link
              href={localePath('/nalog/prijava', locale)}
              className="text-accent-text underline underline-offset-4"
            >
              {t('signIn')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
