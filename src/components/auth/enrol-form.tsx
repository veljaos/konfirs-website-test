'use client';

import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { confirmEnrolment } from '@/lib/auth/actions';
import { AuthForm } from './auth-form';
import { RecoveryCodes } from './recovery-codes';

/**
 * Enrolment: scan the QR, type what the app shows, keep the ten codes.
 *
 * The QR is rendered on the server and handed down as a data URI, so the
 * secret never travels as a query parameter and no image endpoint exists
 * that could be asked for somebody else's.
 */
export function EnrolForm({
  qr,
  secretText,
  canTrustDevice,
  continueHref,
}: {
  qr: string;
  secretText: string;
  canTrustDevice: boolean;
  continueHref: string;
}) {
  const t = useTranslations('auth');

  return (
    <AuthForm
      action={confirmEnrolment}
      submitLabel={t('continue')}
      onSuccess={(state) => (
        <RecoveryCodes codes={state.recoveryCodes ?? []} continueHref={continueHref} />
      )}
    >
      {({ error }) => (
        <>
          {/*
            A data URI of a QR that exists for one enrolment. next/image
            would add an optimiser hop for an image that is already in the
            document and must not be fetched from anywhere.
          */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qr}
            alt=""
            width={200}
            height={200}
            className="rounded-[var(--radius-sm)] border border-border bg-white p-2"
          />

          <details className="text-sm">
            <summary className="cursor-pointer text-accent underline underline-offset-4">
              {t('secretAsText')}
            </summary>
            <p className="mt-2 font-mono text-base tracking-widest break-all">{secretText}</p>
          </details>

          <Field
            id="enrol-code"
            label={t('code')}
            hint={t('codeHint')}
            required
            error={error('code')}
          >
            {(props) => (
              <Input
                {...props}
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={7}
                className="max-w-40 text-lg tracking-[0.3em] tabular-nums"
              />
            )}
          </Field>

          {canTrustDevice ? (
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" name="trustDevice" value="on" className="mt-1" />
              <span>{t('trustDevice')}</span>
            </label>
          ) : null}

          <Alert tone="info">
            <p>{t('whyTwoFactor')}</p>
          </Alert>
        </>
      )}
    </AuthForm>
  );
}
