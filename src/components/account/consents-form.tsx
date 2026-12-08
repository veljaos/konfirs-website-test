'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { setConsents } from '@/lib/account/actions';
import { emptyAccountState, type AccountState } from '@/lib/account/state';

/** The two switches, and one button that saves both. */
export function ConsentsForm({ newsletter, tracking }: { newsletter: boolean; tracking: boolean }) {
  const t = useTranslations('data');
  const [state, submit, pending] = useActionState<AccountState, FormData>(
    setConsents,
    emptyAccountState,
  );

  return (
    <form action={submit} className="mt-4 flex flex-col gap-4">
      {state.status === 'success' && state.message ? (
        <Alert tone="success">{t(`notices.${state.message}`)}</Alert>
      ) : null}
      {state.status === 'error' && state.message ? (
        <Alert tone="danger" role="alert">
          {t(`errors.${state.message}`)}
        </Alert>
      ) : null}

      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          name="newsletter"
          defaultChecked={newsletter}
          className="mt-1 size-4 accent-[var(--color-accent)]"
        />
        <span>
          <span className="font-medium">{t('newsletter')}</span>
          <span className="block text-sm text-ink-body">{t('newsletterNote')}</span>
        </span>
      </label>

      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          name="eventTrackingConsent"
          defaultChecked={tracking}
          className="mt-1 size-4 accent-[var(--color-accent)]"
        />
        <span>
          <span className="font-medium">{t('tracking')}</span>
          <span className="block text-sm text-ink-body">{t('trackingNote')}</span>
        </span>
      </label>

      <div>
        <Button type="submit" variant="secondary" disabled={pending}>
          {pending ? t('saving') : t('save')}
        </Button>
      </div>
    </form>
  );
}
