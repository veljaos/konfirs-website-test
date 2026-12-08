'use client';

import * as React from 'react';
import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ConsentCheckbox } from './consent-checkbox';
import { Honeypot } from './honeypot';
import { submitLead } from '@/lib/forms/actions';
import { emptyFormState } from '@/lib/forms/state';
import type { SiteKey } from '@/lib/site';

/** An address and a consent. Confirmed by e-mail before anything is sent. */
export function NewsletterForm({ site, note }: { site: SiteKey; note?: string }) {
  const t = useTranslations('forms');
  const [state, action, pending] = useActionState(submitLead, emptyFormState);
  const [startedAt] = React.useState(() => Date.now());

  if (state.status === 'success') {
    return (
      <Alert tone="success" title={t('successTitle')} role="status">
        <p>{t('successBody')}</p>
      </Alert>
    );
  }

  return (
    <form action={action} noValidate className="relative flex flex-col gap-4">
      <input type="hidden" name="kind" value="newsletter" />
      <input type="hidden" name="site" value={site} />
      <Honeypot startedAt={startedAt} />

      <Field
        id="newsletter-email"
        label={t('email')}
        required
        error={state.errors?.email ? t('emailInvalid') : undefined}
      >
        {(props) => <Input {...props} name="email" type="email" autoComplete="email" />}
      </Field>

      <ConsentCheckbox
        id="newsletter-consent"
        label={t('consent')}
        error={state.errors?.consent ? t('consentRequired') : undefined}
      />

      {note ? <p className="text-sm text-ink-body">{note}</p> : null}

      <Button type="submit" disabled={pending} className="self-start">
        {pending ? t('submitting') : t('submit')}
      </Button>
    </form>
  );
}
