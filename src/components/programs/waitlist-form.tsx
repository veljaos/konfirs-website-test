'use client';

import * as React from 'react';
import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Honeypot } from '@/components/forms/honeypot';
import { waitForProgram } from '@/lib/forms/program-waitlist';
import { emptyFormState } from '@/lib/forms/state';

/** One address, for one message, when the program is ready. */
export function ProgramWaitlistForm({
  program,
  locale,
  privacyHref,
}: {
  program: string;
  locale: string;
  privacyHref: string;
}) {
  const t = useTranslations('programs');
  const forms = useTranslations('forms');
  const [state, action, pending] = useActionState(waitForProgram, emptyFormState);
  const [startedAt] = React.useState(() => Date.now());

  if (state.status === 'success') {
    return (
      <Alert tone="success" title={t('waitSentTitle')} role="status">
        <p>{t('waitSentBody')}</p>
      </Alert>
    );
  }

  return (
    <form action={action} noValidate className="relative flex flex-col gap-4">
      <input type="hidden" name="program" value={program} />
      <input type="hidden" name="locale" value={locale} />
      <Honeypot startedAt={startedAt} />
      {state.message ? (
        <Alert tone="danger" title={forms('errorTitle')} role="alert">
          <p>{forms('errorBody')}</p>
        </Alert>
      ) : null}
      <Field
        id="program-wait-email"
        label={forms('email')}
        required
        error={state.errors?.email ? forms('emailInvalid') : undefined}
      >
        {(props) => <Input {...props} name="email" type="email" autoComplete="email" />}
      </Field>
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? forms('submitting') : t('waitSubmit')}
      </Button>
      <p className="text-ink-muted text-sm">
        {t('waitPromise')}{' '}
        <a href={privacyHref} className="text-accent-text underline underline-offset-4">
          {forms('privacyLabel')}
        </a>
      </p>
    </form>
  );
}
