'use client';

import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { verifyCode } from '@/lib/auth/actions';
import { AuthForm } from './auth-form';

/**
 * The second factor at sign-in.
 *
 * `autoComplete="one-time-code"` is what makes a phone offer the code from
 * the keyboard, and `inputMode="numeric"` is what gives it a number pad.
 */
export function CodeForm({ canTrustDevice }: { canTrustDevice: boolean }) {
  const t = useTranslations('auth');

  return (
    <AuthForm action={verifyCode} submitLabel={t('signIn')} block>
      {({ error }) => (
        <>
          <Field
            id="totp-code"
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
                className="code-input max-w-full"
                autoFocus
              />
            )}
          </Field>

          {canTrustDevice ? (
            <label className="text-small flex items-start gap-3">
              <input
                type="checkbox"
                name="trustDevice"
                value="on"
                className="accent-accent mt-0.5 size-5 shrink-0"
              />
              <span>{t('trustDevice')}</span>
            </label>
          ) : null}
        </>
      )}
    </AuthForm>
  );
}
