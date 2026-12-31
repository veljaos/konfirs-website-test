'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Honeypot } from '@/components/forms/honeypot';
import { PrivacyNote } from '@/components/forms/privacy-note';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { submitComplaint } from '@/lib/legal/complaints/actions';
import { DEMANDS, emptyComplaintState, type Demand } from '@/lib/legal/complaints/state';

const KEYS = Object.keys(DEMANDS) as Demand[];

/** A complaint, on one screen, with what the record of complaints asks for. */
export function ComplaintForm({
  defaults,
  privacyHref,
}: {
  defaults: { name: string; email: string };
  privacyHref: string;
}) {
  const t = useTranslations('complaint');
  const [state, act, pending] = React.useActionState(submitComplaint, emptyComplaintState);
  const [startedAt] = React.useState(() => Date.now());
  const error = (field: string) =>
    state.errors?.[field] ? t(`errors.${state.errors[field]}`) : undefined;

  if (state.status === 'success') {
    return (
      <Alert tone="success" role="status" title={t('sent')}>
        <p>{t('sentLead', { number: state.number ?? '' })}</p>
      </Alert>
    );
  }

  return (
    <form
      className="flex max-w-xl flex-col gap-5"
      noValidate
      onSubmit={(event) => {
        // Not `action=`: React would empty the form when a field is wrong.
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        React.startTransition(() => {
          act(data);
        });
      }}
    >
      <Honeypot startedAt={startedAt} />
      {state.status === 'error' && state.message ? (
        <Alert tone="danger" role="alert">
          <p>{t(`errors.${state.message}`)}</p>
        </Alert>
      ) : null}
      <Field id="complaint-name" label={t('name')} error={error('name')} required>
        {(control) => (
          <Input {...control} name="name" defaultValue={defaults.name} autoComplete="name" />
        )}
      </Field>
      <Field
        id="complaint-email"
        label={t('email')}
        hint={t('emailHint')}
        error={error('email')}
        required
      >
        {(control) => (
          <Input
            {...control}
            name="email"
            type="email"
            defaultValue={defaults.email}
            autoComplete="email"
          />
        )}
      </Field>
      <Field id="complaint-what" label={t('what')} error={error('what')} required>
        {(control) => <Input {...control} name="what" autoComplete="off" />}
      </Field>
      <Field
        id="complaint-number"
        label={t('number')}
        hint={t('numberHint')}
        optionalLabel={t('optional')}
      >
        {(control) => <Input {...control} name="number" autoComplete="off" />}
      </Field>
      <Field
        id="complaint-description"
        label={t('description')}
        error={error('description')}
        required
      >
        {(control) => <Textarea {...control} name="description" rows={5} />}
      </Field>
      <Field id="complaint-demand" label={t('demand')} error={error('demand')} required>
        {(control) => (
          <Select {...control} name="demand" defaultValue={KEYS[0]}>
            {KEYS.map((key) => (
              <option key={key} value={key}>
                {t(`demands.${key}`)}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <PrivacyNote href={privacyHref} />
      <div>
        <Button type="submit" disabled={pending}>
          {t(pending ? 'sending' : 'send')}
        </Button>
      </div>
    </form>
  );
}
