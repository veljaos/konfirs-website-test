'use client';

import * as React from 'react';
import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  confirmReEnrolment,
  regenerateRecoveryCodes,
  revokeDevice,
  startReEnrolment,
} from '@/lib/auth/actions';
import { emptyAuthState } from '@/lib/auth/state';
import { AuthForm } from './auth-form';
import { RecoveryCodes } from './recovery-codes';

/**
 * A device as the page shows it. The dates arrive already written out: a
 * function cannot cross from a server component into a client one, so the
 * formatting happens on the server and only strings come over.
 */
export interface TrustedDevice {
  label: string | null;
  deviceHash: string;
  trustedAt: string;
  expiresAt: string;
}

/**
 * Everything a reader can do to their own second factor.
 *
 * Each of the three asks for a current code before it changes anything: an
 * open session is not proof that the person at the keyboard is the one who
 * owns the authenticator.
 */
export function TwoFactorManager({
  devices,
  codesLeft,
  accountHref,
}: {
  devices: TrustedDevice[];
  codesLeft: number;
  accountHref: string;
}) {
  const t = useTranslations('auth');

  return (
    <div className="flex flex-col gap-12">
      <section>
        <h2 className="text-xl">{t('recoveryCodesTitle')}</h2>
        <p className="mt-2 text-ink-body">{t('codesLeft', { count: codesLeft })}</p>
        <p className="mt-1 text-sm text-ink-body">{t('regenerateCodesBody')}</p>

        <div className="mt-5 max-w-sm">
          <AuthForm
            action={regenerateRecoveryCodes}
            submitLabel={t('regenerateCodes')}
            onSuccess={(state) => (
              <RecoveryCodes codes={state.recoveryCodes ?? []} continueHref={accountHref} />
            )}
          >
            {({ error }) => (
              <Field id="codes-code" label={t('code')} required error={error('code')}>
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
            )}
          </AuthForm>
        </div>
      </section>

      <section>
        <h2 className="text-xl">{t('reEnrol')}</h2>
        <p className="mt-2 text-sm text-ink-body">{t('reEnrolBody')}</p>
        <div className="mt-5 max-w-sm">
          <ReEnrol accountHref={accountHref} />
        </div>
      </section>

      <section>
        <h2 className="text-xl">{t('trustedDevices')}</h2>
        {devices.length ? (
          <ul className="mt-4 flex max-w-xl flex-col gap-3">
            {devices.map((entry) => (
              <li
                key={entry.deviceHash}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-border p-4"
              >
                <div>
                  <p className="font-medium">{entry.label ?? t('unknownDevice')}</p>
                  <p className="text-sm text-ink-body">
                    {t('deviceTrustedAt', { date: entry.trustedAt })} ·{' '}
                    {t('deviceExpires', { date: entry.expiresAt })}
                  </p>
                </div>
                <form action={revokeDevice}>
                  <input type="hidden" name="deviceHash" value={entry.deviceHash} />
                  <Button type="submit" variant="secondary" size="sm">
                    {t('revokeDevice')}
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-ink-body">{t('devicesEmpty')}</p>
        )}
      </section>
    </div>
  );
}

/**
 * Two steps in one place: a current code, then the new QR and a code from
 * it. The old authenticator keeps working until the second step finishes.
 */
function ReEnrol({ accountHref }: { accountHref: string }) {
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
