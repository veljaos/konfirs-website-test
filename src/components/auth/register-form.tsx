'use client';

import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { ChoiceChip, ChoiceGroup } from '@/components/ui/choice-chip';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { register } from '@/lib/auth/actions';
import { AuthForm } from './auth-form';

/**
 * Opening an account. No telephone field, here or anywhere: everything that
 * follows happens in writing.
 */
export function RegisterForm({ locale, privacyHref }: { locale: string; privacyHref: string }) {
  const t = useTranslations('auth');

  return (
    <AuthForm
      action={register}
      submitLabel={t('register')}
      block
      onSuccess={() => (
        <Alert tone="success" title={t('verifyEmailTitle')} role="status">
          <p>{t('notices.checkYourEmail')}</p>
        </Alert>
      )}
    >
      {({ error }) => (
        <>
          <input type="hidden" name="locale" value={locale} />

          <Field id="register-name" label={t('name')} required error={error('name')}>
            {(props) => <Input {...props} name="name" autoComplete="name" autoFocus />}
          </Field>

          <Field id="register-email" label={t('email')} required error={error('email')}>
            {(props) => (
              <Input
                {...props}
                name="email"
                type="email"
                autoComplete="username"
                inputMode="email"
              />
            )}
          </Field>

          <ChoiceGroup legend={t('customerType')}>
            <ChoiceChip
              name="customerType"
              value="company"
              label={t('customerCompany')}
              defaultChecked
            />
            <ChoiceChip name="customerType" value="individual" label={t('customerIndividual')} />
          </ChoiceGroup>

          <Field id="register-company" label={t('company')} error={error('company')}>
            {(props) => <Input {...props} name="company" autoComplete="organization" />}
          </Field>

          <Field
            id="register-password"
            label={t('password')}
            hint={t('passwordRule')}
            required
            error={error('password')}
          >
            {(props) => (
              <Input {...props} name="password" type="password" autoComplete="new-password" />
            )}
          </Field>

          <Field
            id="register-password-again"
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

          <label className="text-small text-ink flex items-start gap-3">
            <input
              type="checkbox"
              name="consent"
              value="on"
              required
              className="accent-accent mt-1 size-4 shrink-0"
            />
            <span>
              {t.rich('consentLabel', {
                privacy: (chunks) => (
                  <a href={privacyHref} className="text-accent-text underline underline-offset-4">
                    {chunks}
                  </a>
                ),
              })}
            </span>
          </label>

          <label className="text-small text-ink flex items-start gap-3">
            <input
              type="checkbox"
              name="newsletter"
              value="on"
              className="accent-accent mt-1 size-4 shrink-0"
            />
            <span>{t('newsletterOptIn')}</span>
          </label>

          <p className="text-small text-ink-muted">{t('whyTwoFactor')}</p>
        </>
      )}
    </AuthForm>
  );
}
