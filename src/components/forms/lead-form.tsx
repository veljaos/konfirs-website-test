'use client';

import * as React from 'react';
import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { ConsentCheckbox } from './consent-checkbox';
import { FileDrop } from './file-drop';
import { Honeypot } from './honeypot';
import { WhatsAppLink } from './whatsapp-link';
import { asksFor } from '@/lib/forms/asks';
import { submitLead } from '@/lib/forms/actions';
import { emptyFormState } from '@/lib/forms/state';
import { LEAD_KIND_META, type LeadKind } from '@/lib/forms/kinds';
import type { SiteKey } from '@/lib/site';

export interface LeadFormProps {
  kind: LeadKind;
  site: SiteKey;
  /** Which fields to show beyond name and e-mail. Three at most, by rule 6. */
  fields?: ('company' | 'pib' | 'message')[];
  messageLabel?: string;
  /**
   * What the message box starts with. The configurator on the pricing page
   * sends the chosen package this way, so nobody retypes it. It is a
   * default, not a lock: it can be edited or emptied like any other field.
   */
  defaultMessage?: string;
  whatHappensNext?: string | null;
  /** The WhatsApp link from the admin, or null while there is none. */
  whatsapp?: string | null;
  /** How long an inquiry that does not become work is kept. */
  keptMonths?: number;
  submitLabel?: string;
  privacyHref: string;
  sourceUrl?: string;
  offerNewsletter?: boolean;
  /**
   * Whether to offer the upload area. Defaults to what the kind says in
   * `LEAD_KIND_META`: a question about a balance sheet is worth half as much
   * without the balance sheet.
   */
  withFiles?: boolean;
  /**
   * Questions this form asks beyond the shared ones, each as a radio group.
   * The answers travel with the enquiry and are read in the admin.
   */
  questions?: { name: string; label: string; options: { value: string; label: string }[] }[];
}

/**
 * One pattern for every short form. It is a plain form posting to a server
 * action, so it works with JavaScript switched off; with JavaScript it adds
 * the pending state and keeps the page where it is.
 *
 * Rule 6 of the acceptance list: what happens next is written above the
 * button, and the confirmation says when an answer comes.
 */
export function LeadForm({
  kind,
  site,
  fields = ['message'],
  messageLabel,
  defaultMessage,
  whatHappensNext,
  whatsapp,
  keptMonths,
  submitLabel,
  privacyHref,
  sourceUrl,
  offerNewsletter = false,
  withFiles,
  questions = [],
}: LeadFormProps) {
  const t = useTranslations('forms');
  const common = useTranslations('common');
  const asks = asksFor(kind);
  const takesFiles = (withFiles ?? LEAD_KIND_META[kind].takesFiles) && asks.length > 0;
  const [state, action, pending] = useActionState(submitLead, emptyFormState);
  const [startedAt] = React.useState(() => Date.now());
  const idPrefix = `${kind}-form`;

  if (state.status === 'success') {
    return (
      <Alert tone="success" title={t('successTitle')} role="status">
        <p>{t(kind === 'trial-report' ? 'trialReportSuccess' : 'successBody')}</p>
        <div className="mt-4 empty:hidden">
          <WhatsAppLink href={whatsapp} label={common('whatsapp')} />
        </div>
      </Alert>
    );
  }

  const errorFor = (field: string) => {
    const key = state.errors?.[field];
    return key ? t(key as 'fieldInvalid') : undefined;
  };

  return (
    <form action={action} noValidate className="relative flex flex-col gap-5">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="site" value={site} />
      {sourceUrl ? <input type="hidden" name="sourceUrl" value={sourceUrl} /> : null}
      <Honeypot startedAt={startedAt} />

      {state.status === 'error' && !state.errors ? (
        <Alert tone="danger" title={t('errorTitle')} role="alert">
          <p>{t('errorBody')}</p>
        </Alert>
      ) : null}

      <Field id={`${idPrefix}-name`} label={t('name')} required error={errorFor('name')}>
        {(props) => <Input {...props} name="name" autoComplete="name" />}
      </Field>

      <Field id={`${idPrefix}-email`} label={t('email')} required error={errorFor('email')}>
        {(props) => (
          <Input {...props} name="email" type="email" autoComplete="email" inputMode="email" />
        )}
      </Field>

      {fields.includes('company') ? (
        <Field
          id={`${idPrefix}-company`}
          label={t('company')}
          optionalLabel={t('optional')}
          error={errorFor('company')}
        >
          {(props) => <Input {...props} name="company" autoComplete="organization" />}
        </Field>
      ) : null}

      {fields.includes('pib') ? (
        <Field
          id={`${idPrefix}-pib`}
          label={t('pib')}
          optionalLabel={t('optional')}
          error={errorFor('pib')}
        >
          {(props) => (
            <Input {...props} name="pib" inputMode="numeric" maxLength={11} autoComplete="off" />
          )}
        </Field>
      ) : null}

      {fields.includes('message') ? (
        <Field
          id={`${idPrefix}-message`}
          label={messageLabel ?? t('message')}
          required
          error={errorFor('message')}
        >
          {(props) => <Textarea {...props} name="message" rows={5} defaultValue={defaultMessage} />}
        </Field>
      ) : null}

      {/*
       * The questions this one form asks and no other: four of them on the
       * liquidation form, none anywhere else. They are radio groups rather
       * than free text because the answers decide what happens next, and
       * every one of them may be left at "nisam siguran", which is the
       * honest answer for most people and better than a guess.
       */}
      {questions.length ? (
        <fieldset className="border-border-control flex flex-col gap-5 rounded-[var(--radius-lg)] border p-5">
          <legend className="text-small text-ink px-1 font-medium">{t('aboutTheFirm')}</legend>
          {questions.map((question) => (
            <div key={question.name}>
              <p className="text-small text-ink font-medium" id={`${idPrefix}-${question.name}`}>
                {question.label}
              </p>
              <div
                role="radiogroup"
                aria-labelledby={`${idPrefix}-${question.name}`}
                className="mt-2 flex flex-wrap gap-2"
              >
                {question.options.map((option) => (
                  <label
                    key={option.value}
                    className="border-border-control text-ink-body hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-checked:text-ink inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm"
                  >
                    <input
                      type="radio"
                      name={question.name}
                      value={option.value}
                      className="accent-accent"
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </fieldset>
      ) : null}

      {takesFiles ? <FileDrop asks={asks} /> : null}

      <ConsentCheckbox
        id={`${idPrefix}-consent`}
        label={t('consent')}
        error={errorFor('consent')}
        privacyHref={privacyHref}
        privacyLabel={t('privacyLabel')}
      />

      {offerNewsletter ? (
        <ConsentCheckbox
          id={`${idPrefix}-newsletter`}
          name="newsletterOptIn"
          label={t('newsletterOptIn')}
          required={false}
        />
      ) : null}

      <div className="rounded-[var(--radius-sm)] border border-border bg-surface-sunken p-4 text-sm">
        <p className="font-medium">{t('whatHappensNext')}</p>
        <p className="mt-1 text-ink-body">
          {whatHappensNext ?? t(kind === 'trial-report' ? 'trialReportPromise' : 'responsePromise')}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="hero" disabled={pending}>
          {pending ? t('submitting') : (submitLabel ?? t('submit'))}
        </Button>
        {/* On the two forms that are a way of getting in touch. A request
            for a report or a licence is not a conversation. */}
        {kind === 'contact' || kind === 'liro' ? (
          <WhatsAppLink href={whatsapp} label={common('whatsapp')} />
        ) : null}
      </div>
      {keptMonths ? (
        <p className="text-small text-ink-muted m-0">{t('kept', { months: keptMonths })}</p>
      ) : null}
    </form>
  );
}
