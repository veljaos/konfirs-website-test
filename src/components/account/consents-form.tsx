'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { setConsents } from '@/lib/account/actions';
import { emptyAccountState, type AccountState } from '@/lib/account/state';

/** The switches a reader owns, and one button that saves them all. */
export function ConsentsForm({
  newsletter,
  tracking,
  showDeadlines,
  deadlineProfile,
  profiles,
}: {
  newsletter: boolean;
  tracking: boolean;
  /** Whether "Sledeći rok" stands on the account overview. */
  showDeadlines: boolean;
  deadlineProfile: string | null;
  /** The filing profiles, as the calendar names them. */
  profiles: { value: string; label: string }[];
}) {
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

      {/*
       * Not a consent: a preference about this reader's own overview. It is
       * in this form because a second form with one checkbox is a second
       * save button to find.
       */}
      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          name="showDeadlines"
          defaultChecked={showDeadlines}
          className="mt-1 size-4 accent-[var(--color-accent)]"
        />
        <span>
          <span className="font-medium">{t('deadlines')}</span>
          <span className="text-ink-body block text-sm">{t('deadlinesNote')}</span>
        </span>
      </label>

      <label className="flex max-w-sm flex-col gap-2">
        <span className="font-medium">{t('deadlineProfile')}</span>
        <select
          name="deadlineProfile"
          defaultValue={deadlineProfile ?? ''}
          className="border-border-control bg-surface min-h-12 rounded-[var(--radius)] border px-3"
        >
          <option value="">{t('deadlineProfileAny')}</option>
          {profiles.map((profile) => (
            <option key={profile.value} value={profile.value}>
              {profile.label}
            </option>
          ))}
        </select>
      </label>

      <div>
        <Button type="submit" variant="secondary" disabled={pending}>
          {pending ? t('saving') : t('save')}
        </Button>
      </div>
    </form>
  );
}
