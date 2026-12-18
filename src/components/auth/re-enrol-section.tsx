'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { confirmReEnrolment, startReEnrolment } from '@/lib/auth/actions';
import { emptyAuthState } from '@/lib/auth/state';
import { AuthForm } from './auth-form';
import { RecoveryCodes } from './recovery-codes';

/**
 * Two steps in one place: a current code, then the new QR and a code from
 * it. The old authenticator keeps working until the second step finishes.
 */
export function ReEnrolSection({ accountHref }: { accountHref: string }) {
  const t = useTranslations('auth');
  const [started, start, starting] = useActionState(startReEnrolment, emptyAuthState);

  if (started.status === 'success' && started.enrolment) {
    return (
      <AuthForm
        action={confirmReEnrolment}
        submitLabel={t('continue')}
        onSuccess={(state) => (
          <RecoveryCodes codes={state.recoveryCodes ?? []} continueHref={accountHref} />
        )}
      >
        {({ error }) => (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={started.enrolment!.qr}
              alt=""
              width={200}
              height={200}
              className="rounded-[var(--radius-sm)] border border-border bg-white p-2"
            />
            <details className="text-sm">
              <summary className="cursor-pointer text-accent-text underline underline-offset-4">
                {t('secretAsText')}
              </summary>
              <p className="mt-2 font-mono text-base tracking-widest break-all">
                {started.enrolment!.secretText}
              </p>
            </details>
            <Field
              id="reenrol-new-code"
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
                  className="max-w-40 tracking-[0.3em] tabular-nums"
                />
              )}
            </Field>
          </>
        )}
      </AuthForm>
    );
  }

  return (
    <form action={start} noValidate className="flex flex-col gap-5">
      {started.status === 'error' && started.message ? (
        <Alert tone="danger" role="alert">
          <p>
            {t(
              `errors.${started.message}`,
              started.retryMinutes ? { minutes: started.retryMinutes } : undefined,
            )}
          </p>
        </Alert>
      ) : null}

      <Field id="reenrol-code" label={t('currentCode')} required>
        {(props) => (
          <Input
            {...props}
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={7}
            className="max-w-40 tracking-[0.3em] tabular-nums"
          />
        )}
      </Field>

      <div>
        <Button type="submit" variant="secondary" disabled={starting}>
          {t('reEnrol')}
        </Button>
      </div>
    </form>
  );
}
