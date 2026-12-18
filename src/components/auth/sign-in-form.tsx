'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { signIn } from '@/lib/auth/actions';
import { AuthForm } from './auth-form';
import { PasswordField } from './password-field';

/** Email and password. Nothing is signed in until the code after it. */
export function SignInForm({ next, forgotHref }: { next?: string; forgotHref?: string }) {
  const t = useTranslations('auth');

  return (
    <AuthForm action={signIn} submitLabel={t('signIn')} block>
      {({ error }) => (
        <>
          {next ? <input type="hidden" name="next" value={next} /> : null}
          <Field id="signin-email" label={t('email')} required error={error('email')}>
            {(props) => (
              <Input
                {...props}
                name="email"
                type="email"
                autoComplete="username webauthn"
                inputMode="email"
                autoFocus
              />
            )}
          </Field>
          <Field
            id="signin-password"
            label={t('password')}
            required
            error={error('password')}
            action={
              forgotHref ? (
                <Link href={forgotHref} className="text-ink-body underline underline-offset-4">
                  {t('forgotPassword')}
                </Link>
              ) : undefined
            }
          >
            {(props) => (
              <PasswordField
                {...props}
                name="password"
                show={t('showPassword')}
                hide={t('hidePassword')}
              />
            )}
          </Field>
        </>
      )}
    </AuthForm>
  );
}
