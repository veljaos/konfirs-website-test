'use client';

import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { regenerateRecoveryCodes } from '@/lib/auth/actions';
import { AuthForm } from './auth-form';
import { RecoveryCodes } from './recovery-codes';

/**
 * New recovery codes, the old ones dead from the moment these are made.
 *
 * A current code is asked for first: an open session is not proof that the
 * person at the keyboard is the one who owns the authenticator.
 */
export function RecoveryCodesSection({ accountHref }: { accountHref: string }) {
  const t = useTranslations('auth');

  return (
    <AuthForm
      action={regenerateRecoveryCodes}
      submitLabel={t('regenerateCodes')}
      onSuccess={(state) => (
        <RecoveryCodes codes={state.recoveryCodes ?? []} continueHref={accountHref} />
      )}
    >
      {({ error }) => (
        <>
          <p className="text-ink-body text-sm">{t('regenerateCodesBody')}</p>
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
        </>
      )}
    </AuthForm>
  );
}
