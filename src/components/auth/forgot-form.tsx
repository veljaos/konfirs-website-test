'use client';

import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { requestReset } from '@/lib/auth/actions';
import { AuthForm } from './auth-form';

/** Ask for a reset link. The answer is the same whether the account exists. */
export function ForgotForm() {
  const t = useTranslations('auth');

  return (
    <AuthForm action={requestReset} submitLabel={t('sendLink')} block>
      {({ error }) => (
        <Field id="forgot-email" label={t('email')} required error={error('email')}>
          {(props) => (
            <Input {...props} name="email" type="email" autoComplete="username" autoFocus />
          )}
        </Field>
      )}
    </AuthForm>
  );
}
