'use client';

import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { signIn } from '@/lib/auth/actions';
import { AuthForm } from './auth-form';

/** Email and password. Nothing is signed in until the code after it. */
export function SignInForm({ next }: { next?: string }) {
  const t = useTranslations('auth');

  return (
    <AuthForm action={signIn} submitLabel={t('signIn')}>
      {({ error }) => (
        <>
          {next ? <input type="hidden" name="next" value={next} /> : null}
          <Field id="signin-email" label={t('email')} required error={error('email')}>
            {(props) => (
              <Input
                {...props}
                name="email"
                type="email"
                autoComplete="username"
                inputMode="email"
                autoFocus
              />
            )}
          </Field>
          <Field id="signin-password" label={t('password')} required error={error('password')}>
            {(props) => (
              <Input {...props} name="password" type="password" autoComplete="current-password" />
            )}
          </Field>
        </>
      )}
    </AuthForm>
  );
}
