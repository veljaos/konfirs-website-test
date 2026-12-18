'use client';

import * as React from 'react';
import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ConsentCheckbox } from '@/components/forms/consent-checkbox';
import { Honeypot } from '@/components/forms/honeypot';
import { submitLead } from '@/lib/forms/actions';
import { emptyFormState } from '@/lib/forms/state';
import type { SiteKey } from '@/lib/site';
import type { ResultRow } from './calculator-shell';

/**
 * "Send me this result." The rows go along as JSON, exactly as the shell
 * rendered them, so the figures in the e-mail are the figures that were on
 * the screen. Nothing else about the visitor is asked for, and ticking this
 * does not sign anyone up to anything.
 */
export function SendResultForm({
  rows,
  calculator,
  calculatorName,
  year,
  site,
  privacyHref,
  shareHref,
}: {
  rows: ResultRow[];
  calculator: string;
  calculatorName: string;
  year: number;
  site: SiteKey;
  privacyHref: string;
  /** Reads the address with the entered values, at the moment of sending. */
  shareHref?: () => string;
}) {
  const t = useTranslations('calculators');
  const forms = useTranslations('forms');
  const legal = useTranslations('legal');
  const c = useTranslations('calc');
  const [state, action, pending] = useActionState(submitLead, emptyFormState);
  const [startedAt] = React.useState(() => Date.now());
  const source = React.useRef<HTMLInputElement>(null);

  // The e-mail links back to the calculator with the values that produced the
  // result. The address is read when the form is sent rather than kept in
  // state, because it changes with every keystroke in the inputs above.
  const captureAddress = (): void => {
    if (source.current) source.current.value = shareHref?.() ?? window.location.href;
  };

  if (state.status === 'success') {
    return (
      <Alert tone="success" title={forms('successTitle')} role="status">
        <p>{c('sendResultNote')}</p>
      </Alert>
    );
  }

  return (
    <form
      action={action}
      noValidate
      onSubmit={captureAddress}
      className="relative flex flex-col gap-3 rounded-[var(--radius-lg)] border border-border p-5 no-print"
    >
      <p className="text-sm font-medium">{t('sendToEmail')}</p>
      <p className="text-sm text-ink-body">{c('sendResultNote')}</p>

      <input type="hidden" name="kind" value="kalkulator" />
      <input type="hidden" name="site" value={site} />
      <input type="hidden" name="calculator" value={calculator} />
      <input type="hidden" name="calculatorName" value={calculatorName} />
      <input type="hidden" name="year" value={year} />
      <input
        type="hidden"
        name="result"
        value={JSON.stringify(rows.map((row) => ({ label: row.label, value: row.value })))}
      />
      <input type="hidden" name="sourceUrl" ref={source} defaultValue="" />
      <Honeypot startedAt={startedAt} />

      <Field
        id="calc-email"
        label={forms('email')}
        required
        error={state.errors?.email ? forms('emailInvalid') : undefined}
      >
        {(props) => <Input {...props} name="email" type="email" autoComplete="email" />}
      </Field>

      {/* The questionnaire's consent was about attached documents, of
          which there are none here: this form sends one calculation to one
          address, and says that. */}
      <ConsentCheckbox
        id="calc-consent"
        label={t('sendConsent')}
        privacyHref={privacyHref}
        privacyLabel={legal('privacy')}
        error={state.errors?.consent ? forms('consentRequired') : undefined}
      />

      {state.status === 'error' && !state.errors ? (
        <Alert tone="danger" title={forms('errorTitle')} role="alert">
          <p>{forms('errorBody')}</p>
        </Alert>
      ) : null}

      <Button type="submit" disabled={pending} size="sm" className="self-start">
        {pending ? forms('submitting') : forms('submit')}
      </Button>
    </form>
  );
}
