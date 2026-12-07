'use client';

import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useRecoveryCode } from '@/lib/auth/actions';
import { AuthForm } from './auth-form';

/** The way in when the authenticator is gone: one of the ten saved codes. */
export function RecoveryForm() {
  const t = useTranslations('auth');

  return (
    <AuthForm action={useRecoveryCode} submitLabel={t('continue')}>
      {({ error }) => (
        <Field id="recovery-code" label={t('recoveryCode')} required error={error('code')}>
          {(props) => (
            <Input
              {...props}
              name="code"
              autoComplete="off"
              spellCheck={false}
              maxLength={16}
              className="max-w-56 text-lg tracking-widest uppercase"
              autoFocus
            />
          )}
        </Field>
      )}
    </AuthForm>
  );
}
