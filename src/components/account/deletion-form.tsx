'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { requestDeletion } from '@/lib/account/actions';
import { emptyAccountState, type AccountState } from '@/lib/account/state';

/** Ask for the account to go. It is a request, and the page says why. */
export function DeletionForm({ requestedAt }: { requestedAt: string | null }) {
  const t = useTranslations('data');
  const [state, submit, pending] = useActionState<AccountState, FormData>(
    requestDeletion,
    emptyAccountState,
  );

  if (requestedAt || (state.status === 'success' && state.message === 'deletionRequested')) {
    return (
      <Alert tone="info" className="mt-4 max-w-prose">
        <p>
          {requestedAt
            ? t('notices.deletionPending', { date: requestedAt })
            : t('notices.deletionRequested')}
        </p>
      </Alert>
    );
  }

  return (
    <form action={submit} className="mt-4 flex max-w-prose flex-col gap-4">
      {state.status === 'error' && state.message ? (
        <Alert tone="danger" role="alert">
          {t(`errors.${state.message}`)}
        </Alert>
      ) : null}

      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          name="confirm"
          className="mt-1 size-4 accent-[var(--color-accent)]"
        />
        <span className="text-sm">{t('deleteConfirm')}</span>
      </label>

      <div>
        <Button type="submit" variant="secondary" disabled={pending}>
          {pending ? t('sending') : t('deleteAction')}
        </Button>
      </div>
    </form>
  );
}
