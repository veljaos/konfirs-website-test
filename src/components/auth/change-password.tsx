'use client';

import { useTranslations } from 'next-intl';
import { AuthForm } from '@/components/auth/auth-form';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { changePassword } from '@/lib/auth/actions';

/**
 * Changing a password while signed in.
 *
 * The current one is asked for, because an open session is not proof that
 * the person at the keyboard is the one who owns the account: a borrowed
 * laptop and an unlocked phone are the ordinary cases, not the exotic ones.
 */
export function ChangePasswordForm() {
  const t = useTranslations('auth');

  return (
    <AuthForm
      action={changePassword}
      submitLabel={t('changePassword')}
      onSuccess={() => <p role="status">{t('passwordChanged')}</p>}
    >
      {({ error }) => (
        <>
          <Field id="pw-current" label={t('currentPassword')} required error={error('current')}>
            {(props) => (
              <Input {...props} name="current" type="password" autoComplete="current-password" />
            )}
          </Field>
          <Field id="pw-new" label={t('newPassword')} required error={error('password')}>
            {(props) => (
              <Input {...props} name="password" type="password" autoComplete="new-password" />
            )}
          </Field>
          <Field
            id="pw-confirm"
            label={t('confirmPassword')}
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
        </>
      )}
    </AuthForm>
  );
}
