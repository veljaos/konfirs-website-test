'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { askAboutLesson } from '@/lib/academy/actions';
import { emptyAcademyState } from '@/lib/academy/state';

/** A question about a lesson, in writing, like everything else on this site. */
export function AskForm({ lessonId }: { lessonId: string }) {
  const t = useTranslations('academy');
  const [state, action, pending] = useActionState(askAboutLesson, emptyAcademyState);

  if (state.status === 'success') {
    return (
      <Alert tone="success" role="status">
        <p>{t('askSent')}</p>
      </Alert>
    );
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-3">
      <input type="hidden" name="lesson" value={lessonId} />
      <Field id="ask-question" label={t('askTitle')} hint={t('askLead')} required>
        {(props) => (
          <textarea
            {...props}
            name="question"
            rows={4}
            placeholder={t('askPlaceholder')}
            className="border-border-control bg-surface focus-visible:ring-accent min-h-24 w-full rounded-sm border px-3 py-2 focus-visible:ring-2 focus-visible:outline-none"
          />
        )}
      </Field>
      {state.status === 'error' && state.message ? (
        <Alert tone="warning" role="alert">
          <p>{t(state.message)}</p>
        </Alert>
      ) : null}
      <Button type="submit" disabled={pending} className="self-start">
        {t('askSend')}
      </Button>
    </form>
  );
}
