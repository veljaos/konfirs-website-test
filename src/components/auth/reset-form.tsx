'use client';

import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { resetPassword } from '@/lib/auth/actions';
import { AuthForm } from './auth-form';

/** A new password, and the second factor with it. */
export function ResetForm({ token, signInHref }: { token: string; signInHref: string }) {
  const t = useTranslations('auth');

  return (
    <AuthForm
      action={resetPassword}
      submitLabel={t('changePassword')}
      block
      onSuccess={() => (
        <div className="flex flex-col gap-4">
          <p>{t('notices.passwordChanged')}</p>
          <p>
            <a href={signInHref} className="text-accent-text underline underline-offset-4">
              {t('signIn')}
            </a>
          </p>
        </div>
      )}
    >
      {({ error }) => (
        <>
          <input type="hidden" name="token" value={token} />

          <Field
            id="reset-password"
            label={t('newPassword')}
            hint={t('passwordRule')}
            required
            error={error('password')}
          >
            {(props) => (
              <Input
                {...props}
                name="password"
                type="password"
                autoComplete="new-password"
                autoFocus
              />
            )}
          </Field>

          <Field
            id="reset-password-again"
            label={t('passwordAgain')}
            required
            error={error('passwordConfirm')}
          >
            {(props) => (
              <Input
                {...props}
                name="passwordConfirm"
                type="password"
                autoComplete="new-password"
              />
            )}
          </Field>

          <Field
            id="reset-second-factor"
            label={t('secondFactor')}
            hint={t('secondFactorHint')}
            required
            error={error('secondFactor')}
          >
            {(props) => (
              <Input
                {...props}
                name="secondFactor"
                autoComplete="one-time-code"
                className="max-w-56 tracking-widest"
              />
            )}
          </Field>
        </>
      )}
    </AuthForm>
  );
}
