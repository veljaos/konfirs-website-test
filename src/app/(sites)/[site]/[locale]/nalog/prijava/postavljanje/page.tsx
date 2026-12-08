import Link from 'next/link';
import type { Metadata } from 'next';
import { AuthPanel, AuthTitle } from '@/components/auth/auth-panel';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import QRCode from 'qrcode';
import { EnrolForm } from '@/components/auth/enrol-form';
import { beginEnrolment } from '@/lib/auth/actions';
import { PENDING_COOKIE, readPending, safeNext } from '@/lib/auth/session';
import { otpauthUri, secretAsText } from '@/lib/auth/totp';
import { payloadClient } from '@/lib/payload/client';
import { mayTrustDevice } from '@/lib/auth/device';
import { localePath } from '@/lib/i18n/paths';
import { accountContext } from '../../_lib';

export const dynamic = 'force-dynamic';

/**
 * Enrolment, forced on the first sign-in after registering.
 *
 * The QR is drawn here, on the server, and handed to the form as a data URI:
 * the secret is in the page the reader already has and in nothing else. No
 * endpoint exists that would draw a QR for a user id, because such an
 * endpoint is a way of asking for somebody else's secret.
 */
export default async function EnrolPage({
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

  // Stage `done` means enrolment has just finished and this page is being
  // re-rendered underneath the ten recovery codes. Nothing is set up again
  // and nothing redirects: the codes are shown once and this is that once.
  const enrolling = pending.stage !== 'done';
  const started = enrolling ? await beginEnrolment() : null;
  if (enrolling && !started) redirect(localePath('/nalog/prijava', locale));

  let email = '';
  let roles: unknown = [];
  {
    const payload = await payloadClient();
    const user = await payload.findByID({
      collection: 'users',
      id: pending.userId,
      depth: 0,
      overrideAccess: true,
    });
    email = String((user as { email?: unknown }).email ?? '');
    roles = (user as { roles?: unknown }).roles;
  }

  const qr = started
    ? await QRCode.toDataURL(otpauthUri({ secret: started.secret, account: email }), {
        margin: 0,
        width: 400,
      })
    : '';

  const t = await getTranslations('auth');

  return (
    <AuthPanel>
      <AuthTitle eyebrow={t('enrollStep')} lead={t('twoFactorEnrollBody')}>
        {t('twoFactorEnrollTitle')}
      </AuthTitle>
      <EnrolForm
        qr={qr}
        secretText={started ? secretAsText(started.secret) : ''}
        canTrustDevice={mayTrustDevice(Array.isArray(roles) ? (roles as string[]) : [])}
        continueHref={localePath(safeNext(pending.next), locale)}
      />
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
