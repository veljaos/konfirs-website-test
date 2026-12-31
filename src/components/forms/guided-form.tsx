'use client';

import * as React from 'react';
import { startTransition, useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Check } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ChoiceGroup } from '@/components/ui/choice-chip';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { submitLead } from '@/lib/forms/actions';
import { asksFor } from '@/lib/forms/asks';
import {
  fieldOf,
  isAsked,
  readAnswers,
  sentOf,
  type GuidedChoice,
  type GuidedForm as Definition,
  type GuidedQuestion,
  type Sent,
} from '@/lib/forms/guided';
import type { LeadKind } from '@/lib/forms/kinds';
import { emptyFormState } from '@/lib/forms/state';
import type { SiteKey } from '@/lib/site';
import { useHydrated } from '@/lib/use-hydrated';
import { ConsentCheckbox } from './consent-checkbox';
import { FileDrop } from './file-drop';
import { GuidedIcon } from './guided-icon';
import { Honeypot } from './honeypot';

export interface GuidedFormProps {
  form: Definition;
  kind: LeadKind;
  site: SiteKey;
  locale: string;
  privacyHref: string;
  keptMonths?: number;
  whatHappensNext?: string | null;
}

/** Never kept in the browser: a consent is given each time, a file is not text. */
const NOT_KEPT = new Set(['kind', 'site', 'locale', 'guided', 'consent', 'uploadIds']);

const CONTACT = ['name', 'company', 'email'] as const;

/**
 * A guided form, whatever its questions are.
 *
 * It is one HTML form with every question in it. With a script the steps
 * come one at a time, a question that hangs on another appears when it is
 * needed, and what is typed stays in this browser. Without one it is a long
 * page that posts the same fields to the same place.
 */
export function GuidedForm({
  form,
  kind,
  site,
  locale,
  privacyHref,
  keptMonths,
  whatHappensNext,
}: GuidedFormProps) {
  const t = useTranslations('forms');
  const g = useTranslations('guided');
  const hydrated = useHydrated();
  const [state, action, pending] = useActionState(submitLead, emptyFormState);
  const [startedAt] = React.useState(() => Date.now());
  const [at, setAt] = React.useState(0);
  const [sent, setSent] = React.useState<Sent>({});
  const [restored, setRestored] = React.useState(false);
  const [local, setLocal] = React.useState<Record<string, string>>({});
  const node = React.useRef<HTMLFormElement | null>(null);
  const top = React.useRef<HTMLDivElement | null>(null);
  const storageKey = `konfirs:obrazac:${kind}`;

  // A step none of whose questions is asked is not a step for this reader.
  const steps = form.steps.filter((step) => step.questions.some((one) => isAsked(form, one, sent)));
  const contact = steps.length;
  const review = contact + 1;
  const total = review + 1;
  const { answers } = readAnswers(form, sent);

  const errors: Record<string, string> = { ...local };
  for (const [field, key] of Object.entries(state.errors ?? {})) {
    if (!(field in local)) errors[field] = key;
  }
  const errorFor = (field: string): string | undefined =>
    errors[field] ? t(errors[field] as 'fieldInvalid') : undefined;

  const read = (): Sent => {
    const now = node.current ? sentOf(new FormData(node.current)) : {};
    setSent(now);
    return now;
  };

  const keep = (): void => {
    const now = read();
    // An answer that is being changed is not wrong until the next click.
    setLocal({});
    const kept = Object.fromEntries(Object.entries(now).filter(([name]) => !NOT_KEPT.has(name)));
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(kept));
    } catch {
      // A browser with storage switched off does not keep the answers.
    }
  };

  // Once, after hydration: what was typed here before goes back in.
  const attach = React.useCallback(
    (form: HTMLFormElement | null): void => {
      node.current = form;
      if (!form || form.dataset.restored) return;
      form.dataset.restored = 'yes';
      let kept: Record<string, unknown> = {};
      try {
        kept = JSON.parse(window.localStorage.getItem(storageKey) ?? '{}') as typeof kept;
      } catch {
        return;
      }
      let any = false;
      for (const control of Array.from(form.elements)) {
        const values = kept[(control as HTMLInputElement).name];
        if (!Array.isArray(values)) continue;
        if (control instanceof HTMLInputElement && /^(radio|checkbox)$/.test(control.type)) {
          control.checked = values.includes(control.value);
        } else if (
          (control instanceof HTMLInputElement && control.type !== 'hidden') ||
          control instanceof HTMLTextAreaElement
        ) {
          control.value = String(values[0] ?? '');
        } else continue;
        any = true;
      }
      if (!any) return;
      setSent(sentOf(new FormData(form)));
      setRestored(true);
    },
    [storageKey],
  );

  const drop = React.useCallback((): void => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Nothing to forget.
    }
  }, [storageKey]);

  const show = (next: number): void => {
    setAt(next);
    // The heading of the step is where a screen reader should be.
    requestAnimationFrame(() => {
      top.current?.scrollIntoView({ block: 'start' });
      top.current?.querySelector<HTMLElement>('[data-step-title]:not([hidden] *)')?.focus({
        preventScroll: true,
      });
    });
  };

  /** What is wrong in one step, by field. */
  const wrongIn = (index: number, now: Sent): Record<string, string> => {
    const step = steps[index];
    if (step) return readAnswers(form, now, [step]).errors;
    if (index !== contact) return {};
    const out: Record<string, string> = {};
    if ((now.name?.[0] ?? '').length < 2) out.name = 'fieldInvalid';
    if (!/^\S+@\S+\.\S{2,}$/.test(now.email?.[0] ?? '')) out.email = 'emailInvalid';
    return out;
  };

  const next = (): void => {
    const wrong = wrongIn(at, read());
    setLocal(wrong);
    if (Object.keys(wrong).length === 0) show(at + 1);
  };

  const submit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (at < review) {
      next();
      return;
    }
    const data = new FormData(event.currentTarget);
    if (!data.get('consent')) {
      setLocal({ consent: 'consentRequired' });
      return;
    }
    setLocal({});
    // Not `action={…}` on its own: that empties the form when the answer
    // comes back, and an answer may be "check this field".
    startTransition(() => action(data));
  };

  if (state.status === 'success') {
    return (
      <div ref={drop} role="status">
        <span className="bg-accent-soft text-accent-text inline-flex size-12 items-center justify-center rounded-full">
          <Check className="size-6" aria-hidden />
        </span>
        <h3 className="mt-4">{form.doneTitle || t('successTitle')}</h3>
        <p className="text-ink-body mt-2">{t('successBody')}</p>
        {form.doneSteps.length ? (
          <ol className="text-ink-body mt-4 flex list-decimal flex-col gap-2 pl-5">
            {form.doneSteps.map((one) => (
              <li key={one}>{one}</li>
            ))}
          </ol>
        ) : null}
      </div>
    );
  }

  const failed = state.status === 'error';
  const hidden = (index: number): boolean => hydrated && index !== at;

  return (
    <div ref={top} className="scroll-mt-28">
      {hydrated ? (
        <div className="mb-6">
          <p className="text-small text-ink-body m-0" aria-live="polite">
            {t('stepOf', { current: at + 1, total })}
          </p>
          <div className="bg-surface-sunken mt-2 h-1.5 overflow-hidden rounded-full" aria-hidden>
            <div
              className="bg-accent h-full rounded-full transition-[width] duration-300"
              style={{ width: `${String(((at + 1) / total) * 100)}%` }}
            />
          </div>
        </div>
      ) : null}

      <form
        ref={attach}
        action={action}
        onSubmit={submit}
        onChange={keep}
        noValidate={hydrated}
        className="relative flex flex-col gap-10"
      >
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="site" value={site} />
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="guided" value="1" />
        <Honeypot startedAt={startedAt} />

        {form.note && (!hydrated || at === 0) ? (
          <p className="text-small text-ink-body bg-surface-sunken m-0 rounded-[var(--radius-md)] p-4">
            {form.note}
          </p>
        ) : null}

        {restored && at === 0 ? (
          <Alert tone="info" role="status">
            <p>{g('restored')}</p>
            <button
              type="button"
              className="text-accent-text mt-2 underline underline-offset-4"
              onClick={() => {
                drop();
                node.current?.reset();
                setSent({});
                setRestored(false);
              }}
            >
              {g('startOver')}
            </button>
          </Alert>
        ) : null}

        {failed ? (
          <Alert tone="danger" title={t('errorTitle')} role="alert">
            <p>{state.errors ? g('checkMarked') : t('errorBody')}</p>
          </Alert>
        ) : null}

        {form.steps.map((step) => {
          const index = steps.indexOf(step);
          return (
            <Step
              key={step.title}
              title={step.title}
              hint={step.hint}
              hidden={index === -1 ? hydrated : hidden(index)}
            >
              {step.questions.map((question) => (
                <Question
                  key={question.key}
                  question={question}
                  kind={kind}
                  hidden={hydrated && !isAsked(form, question, sent)}
                  hydrated={hydrated}
                  given={state.sent}
                  error={errorFor(fieldOf(question.key))}
                  optional={t('optional')}
                  needsScript={g('filesNeedScript')}
                />
              ))}
            </Step>
          );
        })}

        <Step title={g('contact')} hint={g('contactHint')} hidden={hidden(contact)}>
          <Field id={`${kind}-g-name`} label={t('name')} required error={errorFor('name')}>
            {(props) => (
              <Input
                {...props}
                name="name"
                autoComplete="name"
                defaultValue={state.sent?.name?.[0]}
              />
            )}
          </Field>
          <Field
            id={`${kind}-g-company`}
            label={form.companyLabel || t('company')}
            optionalLabel={t('optional')}
          >
            {(props) => (
              <Input
                {...props}
                name="company"
                autoComplete="organization"
                defaultValue={state.sent?.company?.[0]}
              />
            )}
          </Field>
          <Field id={`${kind}-g-email`} label={t('email')} required error={errorFor('email')}>
            {(props) => (
              <Input
                {...props}
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                defaultValue={state.sent?.email?.[0]}
              />
            )}
          </Field>
        </Step>

        <Step title={g('review')} hint={hydrated ? g('reviewHint') : ''} hidden={hidden(review)}>
          {hydrated ? (
            <dl className="border-border divide-border m-0 divide-y rounded-[var(--radius-md)] border">
              {steps.map((step, index) => {
                const mine = readAnswers(form, sent, [step]).answers;
                return (
                  <Reviewed
                    key={step.title}
                    title={step.title}
                    rows={mine.map((one) => [one.question, one.answer])}
                    empty={g('noAnswer')}
                    change={g('change')}
                    onChange={() => show(index)}
                  />
                );
              })}
              <Reviewed
                title={g('contact')}
                rows={CONTACT.flatMap((name) =>
                  sent[name]?.[0]
                    ? [
                        [
                          name === 'company' && form.companyLabel ? form.companyLabel : t(name),
                          sent[name][0],
                        ] as [string, string],
                      ]
                    : [],
                )}
                empty={g('noAnswer')}
                change={g('change')}
                onChange={() => show(contact)}
              />
            </dl>
          ) : null}
          <ConsentCheckbox
            id={`${kind}-g-consent`}
            label={t('consent')}
            error={errorFor('consent')}
            privacyHref={privacyHref}
            privacyLabel={t('privacyLabel')}
          />
          <div className="border-border bg-surface-sunken rounded-[var(--radius-sm)] border p-4 text-sm">
            <p className="font-medium">{t('whatHappensNext')}</p>
            <p className="text-ink-body mt-1">{whatHappensNext || t('responsePromise')}</p>
          </div>
        </Step>

        <div className="flex flex-wrap items-center gap-3">
          {hydrated && at > 0 ? (
            <Button type="button" variant="secondary" size="hero" onClick={() => show(at - 1)}>
              {g('back')}
            </Button>
          ) : null}
          <Button type="submit" size="hero" disabled={pending}>
            {hydrated && at < review ? g('next') : pending ? t('submitting') : t('submit')}
          </Button>
        </div>
        {keptMonths && (!hydrated || at === review) ? (
          <p className="text-small text-ink-muted m-0">{t('kept', { months: keptMonths })}</p>
        ) : null}
        <p className="sr-only" aria-live="polite">
          {hydrated && at === review ? g('answered', { count: answers.length }) : ''}
        </p>
      </form>
    </div>
  );
}

function Step({
  title,
  hint,
  hidden,
  children,
}: {
  title: string;
  hint?: string;
  hidden: boolean;
  children: React.ReactNode;
}) {
  return (
    <section hidden={hidden} className={cn('flex-col gap-7', hidden ? 'hidden' : 'flex')}>
      <div>
        <h3 data-step-title tabIndex={-1} className="text-h3 font-heading m-0 outline-none">
          {title}
        </h3>
        {hint ? <p className="text-ink-body mt-2 mb-0">{hint}</p> : null}
      </div>
      {children}
    </section>
  );
}

function Question({
  question,
  kind,
  hidden,
  hydrated,
  given,
  error,
  optional,
  needsScript,
}: {
  question: GuidedQuestion;
  kind: LeadKind;
  hidden: boolean;
  hydrated: boolean;
  /** What was sent and came back, for a reader without a script. */
  given?: Sent;
  error?: string;
  optional: string;
  needsScript: string;
}) {
  const id = `${kind}-${question.key}`;
  const name = fieldOf(question.key);
  const legend = question.required ? question.text : `${question.text} (${optional})`;
  return (
    <div hidden={hidden}>
      {question.kind === 'one' || question.kind === 'many' ? (
        <ChoiceGroup legend={legend} hint={question.hint} invalid={!!error} error={error}>
          <div className="grid w-full gap-3 sm:grid-cols-2">
            {question.choices.map((choice) => (
              <Choice
                key={choice.key}
                name={name}
                choice={choice}
                type={question.kind === 'one' ? 'radio' : 'checkbox'}
                required={question.kind === 'one' && question.required && !question.dependsOn}
                checked={given?.[name]?.includes(choice.key)}
              />
            ))}
          </div>
        </ChoiceGroup>
      ) : question.kind === 'counts' ? (
        <ChoiceGroup legend={legend} hint={question.hint} invalid={!!error} error={error}>
          <div className="grid w-full gap-4 sm:grid-cols-3">
            {question.choices.map((choice) => (
              <label key={choice.key} className="text-small text-ink flex flex-col gap-1.5">
                <span className="flex items-center gap-2">
                  <GuidedIcon name={choice.icon} />
                  {choice.label}
                </span>
                <Input
                  name={fieldOf(question.key, choice.key)}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="0"
                  defaultValue={given?.[fieldOf(question.key, choice.key)]?.[0]}
                  className="tabular"
                />
              </label>
            ))}
          </div>
        </ChoiceGroup>
      ) : question.kind === 'files' ? (
        <div>
          <p className="text-small text-ink m-0 font-medium">{legend}</p>
          {question.hint ? <p className="text-small text-ink-muted mt-1">{question.hint}</p> : null}
          <div className="mt-3">
            {hydrated ? <FileDrop asks={asksFor(kind)} /> : <p>{needsScript}</p>}
          </div>
        </div>
      ) : (
        <Field
          id={id}
          label={question.text}
          hint={question.hint || undefined}
          optionalLabel={question.required ? undefined : optional}
          // Without a script nobody hides a question that is not asked, so
          // the browser must not insist on it.
          required={question.required && !question.dependsOn}
          error={error}
        >
          {(props) =>
            question.kind === 'long' ? (
              <Textarea
                {...props}
                name={name}
                rows={4}
                maxLength={4000}
                defaultValue={given?.[name]?.[0]}
              />
            ) : (
              <Input {...props} name={name} maxLength={300} defaultValue={given?.[name]?.[0]} />
            )
          }
        </Field>
      )}
    </div>
  );
}

function Choice({
  name,
  choice,
  type,
  required,
  checked,
}: {
  name: string;
  choice: GuidedChoice;
  type: 'radio' | 'checkbox';
  required: boolean;
  checked?: boolean;
}) {
  return (
    <label
      className={cn(
        'border-border-control bg-surface text-ink flex min-h-14 cursor-pointer items-center gap-3',
        'rounded-[var(--radius-md)] border px-4 py-3 transition-colors hover:border-[var(--accent)]',
        'has-[:checked]:border-accent has-[:checked]:bg-accent-soft',
        'has-[:focus-visible]:outline-focus has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2',
      )}
    >
      <GuidedIcon name={choice.icon} />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{choice.label}</span>
        {choice.description ? (
          <span className="text-small text-ink-body block">{choice.description}</span>
        ) : null}
      </span>
      <input
        type={type}
        name={name}
        value={choice.key}
        required={required}
        defaultChecked={checked}
        className="accent-accent size-5 shrink-0 outline-none"
      />
    </label>
  );
}

function Reviewed({
  title,
  rows,
  empty,
  change,
  onChange,
}: {
  title: string;
  rows: [string, string][];
  empty: string;
  change: string;
  onChange: () => void;
}) {
  return (
    <div className="p-4">
      <div className="flex items-center justify-between gap-3">
        <dt className="font-semibold">{title}</dt>
        <button
          type="button"
          onClick={onChange}
          aria-label={`${change}: ${title}`}
          className="text-accent-text min-h-11 px-1 underline underline-offset-4"
        >
          {change}
        </button>
      </div>
      <dd className="m-0 flex flex-col gap-2">
        {rows.length === 0 ? <span className="text-ink-muted">{empty}</span> : null}
        {rows.map(([question, answer]) => (
          <span key={question} className="block">
            <span className="text-small text-ink-muted block">{question}</span>
            <span className="block break-words whitespace-pre-line">{answer}</span>
          </span>
        ))}
      </dd>
    </div>
  );
}
