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
    <AuthForm action={useRecoveryCode} submitLabel={t('continue')} block>
      {({ error }) => (
        <Field id="recovery-code" label={t('recoveryCode')} required error={error('code')}>
          {(props) => (
            <Input
              {...props}
              name="code"
              autoComplete="off"
              spellCheck={false}
              maxLength={16}
              className="text-h4 max-w-full font-heading tracking-[0.2em] uppercase"
              autoFocus
            />
          )}
        </Field>
      )}
    </AuthForm>
  );
}
