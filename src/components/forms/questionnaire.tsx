'use client';

import * as React from 'react';
import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { ConsentCheckbox } from './consent-checkbox';
import { FileDrop, type UploadAsk } from './file-drop';
import { Honeypot } from './honeypot';
import { submitLead } from '@/lib/forms/actions';
import { emptyFormState } from '@/lib/forms/state';
import type { LeadKind } from '@/lib/forms/kinds';
import {
  CURRENT_ACCOUNTANT,
  EMPLOYEE_BANDS,
  LEGAL_FORMS,
  NEED_KINDS,
  PROBLEMS,
  VAT_STATUS,
} from '@/lib/forms/schemas';
import { useHydrated } from '@/lib/use-hydrated';
import type { SiteKey } from '@/lib/site';
import { cn } from '@/lib/cn';

export interface QuestionnaireProps {
  kind: LeadKind;
  site: SiteKey;
  /** Recorded with the lead, so the office knows which language was being read. */
  locale: string;
  /** Names from `industries`, offered as suggestions on the activity field. */
  activities: readonly string[];
  /** The four things the office asks for by name, plus "something else". */
  asks: readonly UploadAsk[];
  privacyHref?: string;
  sourceUrl?: string;
}

const TOTAL = 5;

/** Which step a field belongs to, so a rejected answer is shown where it was given. */
const STEP_OF_FIELD: Record<string, number> = {
  company: 1,
  pib: 1,
  legalForm: 1,
  city: 1,
  employees: 1,
  activity: 1,
  need: 2,
  oneSentence: 2,
  currentAccountant: 3,
  vatStatus: 3,
  payroll: 3,
  software: 3,
  problem: 3,
  problemText: 3,
  uploadIds: 4,
  name: 5,
  email: 5,
  consent: 5,
};

/** Fields whose value is worth keeping between visits. Not the consent, never a file. */
const KEPT = [
  'company',
  'pib',
  'legalForm',
  'city',
  'employees',
  'activity',
  'need',
  'oneSentence',
  'currentAccountant',
  'vatStatus',
  'payroll',
  'software',
  'problem',
  'problemText',
  'name',
  'email',
] as const;

/**
 * The questionnaire, five steps.
 *
 * It is one HTML form all the way through, and every field stays in the
 * document whichever step is on screen: that is what lets the whole thing post
 * in one request, and it is why the same code works with scripting switched
 * off, when the five steps simply read as five headings down a long page.
 *
 * Answers are kept in this browser's local storage, so somebody who leaves to
 * find a trial balance comes back to what they typed. They are restored by
 * writing them into the fields after hydration rather than by rendering them,
 * because the server has no business knowing what is in a visitor's browser.
 */
export function Questionnaire({
  kind,
  site,
  locale,
  activities,
  asks,
  privacyHref = '/pravno/privatnost',
  sourceUrl,
}: QuestionnaireProps) {
  const t = useTranslations('forms');
  const q = useTranslations('intake');
  const hydrated = useHydrated();
  const [state, action, pending] = useActionState(submitLead, emptyFormState);
  const [startedAt] = React.useState(() => Date.now());
  const [step, setStep] = React.useState(1);
  const [pinned, setPinned] = React.useState(true);
  const [restored, setRestored] = React.useState(false);
  const form = React.useRef<HTMLFormElement | null>(null);
  const storageKey = `konfirs:upitnik:${kind}`;

  const errorStep = pinned ? firstStepWithError(state.errors) : null;
  const shown = errorStep ?? step;

  const goTo = (next: number): void => {
    setPinned(false);
    setStep(Math.min(Math.max(next, 1), TOTAL));
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const save = (): void => {
    const node = form.current;
    if (!node) return;
    const data = new FormData(node);
    const kept: Record<string, string> = {};
    for (const field of KEPT) {
      const value = data.get(field);
      if (typeof value === 'string' && value !== '') kept[field] = value;
    }
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(kept));
    } catch {
      // A browser with storage switched off simply does not keep the answers.
    }
  };

  // Runs once, on the node, after hydration: a ref and not an effect, because
  // this touches the DOM and nothing else, and must not cause another render.
  const attach = React.useCallback(
    (node: HTMLFormElement | null): void => {
      form.current = node;
      if (!node || restored) return;
      let kept: Record<string, unknown> = {};
      try {
        kept = JSON.parse(window.localStorage.getItem(storageKey) ?? '{}') as typeof kept;
      } catch {
        return;
      }
      let any = false;
      for (const field of KEPT) {
        const value = kept[field];
        if (typeof value !== 'string' || value === '') continue;
        const control = node.elements.namedItem(field);
        if (control instanceof RadioNodeList) {
          for (const radio of control) {
            if (radio instanceof HTMLInputElement && radio.value === value) radio.checked = true;
          }
          any = true;
        } else if (control instanceof HTMLInputElement) {
          if (control.type === 'checkbox') control.checked = value === 'on';
          else control.value = value;
          any = true;
        } else if (control instanceof HTMLSelectElement || control instanceof HTMLTextAreaElement) {
          control.value = value;
          any = true;
        }
      }
      if (any) setRestored(true);
    },
    [restored, storageKey],
  );

  const drop = React.useCallback((): void => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Nothing to forget.
    }
  }, [storageKey]);

  const forget = (): void => {
    drop();
    form.current?.reset();
    setRestored(false);
  };

  // Enter in a one-line field means "next", not "send": the send button is on
  // the last step and only there.
  const onKeyDown = (event: React.KeyboardEvent<HTMLFormElement>): void => {
    if (event.key !== 'Enter' || !hydrated || shown >= TOTAL) return;
    const target = event.target;
    if (target instanceof HTMLTextAreaElement || !(target instanceof HTMLElement)) return;
    if (target instanceof HTMLInputElement && target.type === 'file') return;
    event.preventDefault();
    goTo(shown + 1);
  };

  if (state.status === 'success') {
    // The answers are dropped as the confirmation appears: what was sent has
    // been sent, and a form that greets the next visit pre-filled with a
    // request already answered would be a bug, not a convenience.
    return (
      <div ref={drop}>
        <Alert tone="success" title={t('successTitle')} role="status">
          <p>{t('successBody')}</p>
        </Alert>
      </div>
    );
  }

  const errorFor = (field: string): string | undefined => {
    const key = state.errors?.[field];
    return key ? t(key as 'fieldInvalid') : undefined;
  };

  const visible = (which: number): boolean => !hydrated || which === shown;
  const percent = Math.round((shown / TOTAL) * 100);

  return (
    <form
      ref={attach}
      action={action}
      onChange={save}
      onKeyDown={onKeyDown}
      onSubmit={() => setPinned(true)}
      className="relative flex flex-col gap-8"
    >
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="site" value={site} />
      <input type="hidden" name="locale" value={locale} />
      {sourceUrl ? <input type="hidden" name="sourceUrl" value={sourceUrl} /> : null}
      <Honeypot startedAt={startedAt} />

      {hydrated ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium">{t('stepOf', { current: shown, total: TOTAL })}</span>
            <span className="text-muted tabular-nums">{q('progress', { percent })}</span>
          </div>
          <progress max={100} value={percent} className="h-2 w-full" aria-hidden />
        </div>
      ) : (
        <p className="text-sm text-muted">{q('allSteps')}</p>
      )}

      {restored ? (
        <Alert tone="info" title={t('resumeNotice')} role="status">
          <p>{q('savedLocally')}</p>
          <p className="mt-2">
            <button
              type="button"
              onClick={forget}
              className="text-accent underline underline-offset-4"
            >
              {q('clearSaved')}
            </button>
          </p>
        </Alert>
      ) : null}

      {state.status === 'error' && !state.errors ? (
        <Alert tone="danger" title={t('errorTitle')} role="alert">
          <p>{t('errorBody')}</p>
        </Alert>
      ) : null}

      <Step n={1} title={q('step1')} hint={q('hint1')} shown={visible(1)}>
        <Field
          id="q-company"
          label={t('company')}
          optionalLabel={t('optional')}
          error={errorFor('company')}
        >
          {(props) => <Input {...props} name="company" autoComplete="organization" />}
        </Field>
        <Field
          id="q-pib"
          label={t('pib')}
          optionalLabel={t('optional')}
          error={errorFor('pib')}
          hint={q('whyWeAsk')}
        >
          {(props) => (
            <Input {...props} name="pib" inputMode="numeric" maxLength={11} autoComplete="off" />
          )}
        </Field>
        <Choices
          name="legalForm"
          legend={q('legalForm')}
          options={LEGAL_FORMS}
          labelOf={(value) => q(`legalFormOptions.${value}`)}
        />
        <Field id="q-city" label={t('city')} optionalLabel={t('optional')}>
          {(props) => <Input {...props} name="city" autoComplete="address-level2" />}
        </Field>
        <Field id="q-employees" label={q('employees')} optionalLabel={t('optional')}>
          {(props) => (
            <Select {...props} name="employees" defaultValue="">
              <option value="">{q('chooseOne')}</option>
              {EMPLOYEE_BANDS.map((band) => (
                <option key={band} value={band}>
                  {q(`employeesOptions.${band}`)}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field
          id="q-activity"
          label={q('activity')}
          hint={q('activityHint')}
          optionalLabel={t('optional')}
        >
          {(props) => (
            <>
              <Input {...props} name="activity" list="q-activities" autoComplete="off" />
              <datalist id="q-activities">
                {activities.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </>
          )}
        </Field>
      </Step>

      <Step n={2} title={q('step2')} hint={q('hint2')} shown={visible(2)}>
        <Choices
          name="need"
          legend={q('step2')}
          options={NEED_KINDS}
          labelOf={(value) => q(`needOptions.${value}`)}
        />
        <Field id="q-one-sentence" label={t('oneSentence')} optionalLabel={t('optional')}>
          {(props) => <Textarea {...props} name="oneSentence" rows={3} maxLength={400} />}
        </Field>
      </Step>

      <Step n={3} title={q('step3')} hint={q('hint3')} shown={visible(3)}>
        <Choices
          name="currentAccountant"
          legend={q('currentAccountant')}
          options={CURRENT_ACCOUNTANT}
          labelOf={(value) => q(`accountantOptions.${value}`)}
        />
        <Choices
          name="vatStatus"
          legend={q('vatStatus')}
          options={VAT_STATUS}
          labelOf={(value) => q(`vatOptions.${value}`)}
        />
        <ConsentCheckbox
          id="q-payroll"
          name="payroll"
          label={q('payrollYes')}
          required={false}
          privacyHref={undefined}
        />
        <Field id="q-software" label={q('software')} optionalLabel={t('optional')}>
          {(props) => <Input {...props} name="software" autoComplete="off" />}
        </Field>
        <Field id="q-problem" label={q('biggestProblem')} optionalLabel={t('optional')}>
          {(props) => (
            <Select {...props} name="problem" defaultValue="">
              <option value="">{q('chooseOne')}</option>
              {PROBLEMS.map((problem) => (
                <option key={problem} value={problem}>
                  {q(`problemOptions.${problem}`)}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="q-problem-text" label={q('problemText')} optionalLabel={t('optional')}>
          {(props) => <Textarea {...props} name="problemText" rows={3} maxLength={1000} />}
        </Field>
      </Step>

      <Step n={4} title={q('step4')} hint={q('hint4')} shown={visible(4)}>
        <p className="text-sm text-muted">{q('documentsNote')}</p>
        {hydrated ? (
          <FileDrop asks={asks} />
        ) : (
          <Alert tone="info" title={q('step4')}>
            <p>{q('uploadsNeedScript')}</p>
          </Alert>
        )}
      </Step>

      <Step n={5} title={q('step5')} hint={q('hint5')} shown={visible(5)}>
        <Field id="q-name" label={t('name')} required error={errorFor('name')}>
          {(props) => <Input {...props} name="name" autoComplete="name" />}
        </Field>
        <Field id="q-email" label={t('email')} required error={errorFor('email')}>
          {(props) => (
            <Input {...props} name="email" type="email" autoComplete="email" inputMode="email" />
          )}
        </Field>
        <ConsentCheckbox
          id="q-consent"
          label={t('consent')}
          error={errorFor('consent')}
          privacyHref={privacyHref}
          privacyLabel={t('name') === 'Name' ? 'Privacy' : 'Privatnost'}
        />
        <ConsentCheckbox
          id="q-newsletter"
          name="newsletterOptIn"
          label={t('newsletterOptIn')}
          required={false}
        />
        <div className="rounded-[var(--radius-sm)] border border-border bg-bg-sunken p-4 text-sm">
          <p className="font-medium">{t('whatHappensNext')}</p>
          <p className="mt-1 text-muted">{t('responsePromise')}</p>
        </div>
      </Step>

      <div className="flex flex-wrap items-center gap-3">
        {hydrated && shown > 1 ? (
          <Button type="button" variant="secondary" onClick={() => goTo(shown - 1)}>
            {q('previousStep')}
          </Button>
        ) : null}
        {hydrated && shown < TOTAL ? (
          <Button type="button" onClick={() => goTo(shown + 1)}>
            {q('nextStep')}
          </Button>
        ) : null}
        {!hydrated || shown === TOTAL ? (
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? t('submitting') : t('submit')}
          </Button>
        ) : null}
      </div>
    </form>
  );
}

function Step({
  n,
  title,
  hint,
  shown,
  children,
}: {
  n: number;
  title: string;
  hint: string;
  shown: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      hidden={!shown}
      aria-labelledby={`q-step-${String(n)}`}
      className="flex flex-col gap-5"
    >
      <div>
        <h2 id={`q-step-${String(n)}`} className="text-xl font-semibold">
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted">{hint}</p>
      </div>
      {children}
    </section>
  );
}

function Choices<T extends string>({
  name,
  legend,
  options,
  labelOf,
}: {
  name: string;
  legend: string;
  options: readonly T[];
  labelOf: (value: T) => string;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium text-fg">{legend}</legend>
      {options.map((value) => (
        <label
          key={value}
          className={cn(
            'flex min-h-11 items-center gap-3 rounded-[var(--radius-sm)] border border-border',
            'bg-bg-raised px-3 py-2 text-sm hover:bg-bg-sunken has-checked:border-accent',
          )}
        >
          <input
            type="radio"
            name={name}
            value={value}
            className="size-4 shrink-0 accent-[var(--accent)]"
          />
          <span>{labelOf(value)}</span>
        </label>
      ))}
    </fieldset>
  );
}

function firstStepWithError(errors: Record<string, string> | undefined): number | null {
  if (!errors) return null;
  const steps = Object.keys(errors)
    .map((field) => STEP_OF_FIELD[field])
    .filter((value): value is number => typeof value === 'number');
  return steps.length ? Math.min(...steps) : null;
}
