'use client';

import * as React from 'react';
import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ChoiceChip, ChoiceGroup } from '@/components/ui/choice-chip';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { ConsentCheckbox } from './consent-checkbox';
import { FileDrop } from './file-drop';
import { Honeypot } from './honeypot';
import { WhatsAppLink } from './whatsapp-link';
import { CompanyLookupField, type FoundCompany } from './company-lookup';
import { submitLead } from '@/lib/forms/actions';
import { emptyFormState } from '@/lib/forms/state';
import type { LeadKind } from '@/lib/forms/kinds';
import {
  CURRENT_ACCOUNTANT,
  EMPLOYEE_BANDS,
  ENTITY_KINDS,
  isEntityKind,
  NEEDS_BY_ENTITY,
  PROBLEMS_BY_ENTITY,
  VAT_STATUS,
  type EntityKind,
} from '@/lib/forms/schemas';
import { useHydrated } from '@/lib/use-hydrated';
import type { SiteKey } from '@/lib/site';
import { cn } from '@/lib/cn';

export interface QuestionnaireProps {
  /** The WhatsApp link from the admin, or null while there is none. */
  whatsapp?: string | null;
  /** How long an inquiry that does not become work is kept. */
  keptMonths?: number;
  kind: LeadKind;
  site: SiteKey;
  /** Recorded with the lead, so the office knows which language was being read. */
  locale: string;
  /** The things the office asks for by name; see lib/forms/asks. */
  asks: readonly string[];
  privacyHref: string;
  accountHref?: string;
  sourceUrl?: string;
  /** Where the visitor came from: Za preduzetnike opens the form as one. */
  entity?: EntityKind;
  /** What the visitor asked the search and got no text about. */
  asked?: string;
}

/** The step names down the side, in order. */
const STEP_LABELS = ['step1', 'step2', 'step3', 'step4', 'step5'] as const;

const TOTAL = 5;

/** Da and Ne. Somebody who is not sure leaves it alone; the field is optional. */
const VAT_OFFERED = VAT_STATUS.filter((value) => value !== 'unsure');

/**
 * What this visitor is asked to attach. A preduzetnik has no trial balance
 * and no balance sheet, so asking for one reads as a demand for a document
 * that does not exist.
 */
function asksFor(entity: EntityKind, asks: readonly string[]): readonly string[] {
  if (entity !== 'preduzetnik') return asks;
  return asks.filter((ask) => ask !== 'bruto-bilans' && ask !== 'bilans');
}

/** Which step a field belongs to, so a rejected answer is shown where it was given. */
const STEP_OF_FIELD: Record<string, number> = {
  entity: 1,
  company: 1,
  registryNumber: 1,
  pib: 1,
  mb: 1,
  employees: 1,
  activity: 1,
  need: 2,
  oneSentence: 2,
  currentAccountant: 3,
  vatStatus: 3,
  problems: 3,
  uploadIds: 4,
  name: 5,
  email: 5,
  consent: 5,
};

/** Fields whose value is worth keeping between visits. Not the consent, never a file. */
const KEPT = [
  'entity',
  'registryNumber',
  'company',
  'employees',
  'activity',
  'need',
  'oneSentence',
  'currentAccountant',
  'vatStatus',
  'name',
  'email',
] as const;

/**
 * The questionnaire: five steps and a confirmation.
 *
 * It is one HTML form all the way through, and every field stays in the
 * document whichever step is on screen: that is what lets the whole thing
 * post in one request, and it is why the same code works with scripting
 * switched off, when the five steps simply read as five headings down a
 * long page.
 *
 * Answers are kept in this browser's local storage, so somebody who leaves
 * to find a trial balance comes back to what they typed. They are restored
 * by writing them into the fields after hydration rather than by rendering
 * them, because the server has no business knowing what is in a visitor's
 * browser.
 */
export function Questionnaire({
  kind,
  site,
  locale,
  asks,
  privacyHref,
  accountHref = '/nalog/upiti',
  sourceUrl,
  entity: openedAs = 'doo',
  asked = '',
  whatsapp,
  keptMonths,
}: QuestionnaireProps) {
  const t = useTranslations('forms');
  const q = useTranslations('intake');
  const common = useTranslations('common');
  const hydrated = useHydrated();
  const [state, action, pending] = useActionState(submitLead, emptyFormState);
  const [startedAt] = React.useState(() => Date.now());
  const [step, setStep] = React.useState(1);
  const [pinned, setPinned] = React.useState(true);
  const [restored, setRestored] = React.useState(false);
  const [company, setCompany] = React.useState<FoundCompany | null>(null);
  const [entity, setEntity] = React.useState<EntityKind>(openedAs);
  const [documents, setDocuments] = React.useState(0);
  const [sentName, setSentName] = React.useState('');
  const [sentEmail, setSentEmail] = React.useState('');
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
    setDocuments(data.getAll('uploadIds').filter((value) => value !== '').length);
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
        // What the link brought is newer than what was left here before.
        if (field === 'oneSentence' && asked) continue;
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
    [asked, restored, storageKey],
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
    setCompany(null);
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

  const onSubmit = (): void => {
    setPinned(true);
    const data = form.current ? new FormData(form.current) : null;
    setSentName(String(data?.get('name') ?? ''));
    setSentEmail(String(data?.get('email') ?? ''));
  };

  if (state.status === 'success') {
    // The answers are dropped as the confirmation appears: what was sent has
    // been sent, and a form that greets the next visit pre-filled with a
    // request already answered would be a bug, not a convenience.
    return (
      <div className="container-site pb-16">
        <div className="bg-surface border-border mx-auto max-w-2xl rounded-xl border p-8 md:p-12">
          <Done
            ref={drop}
            href={accountHref}
            labels={{
              title: q('doneTitle', { name: firstName(sentName) }),
              body: q('doneBody', { email: sentEmail }),
              steps:
                entity === 'preduzetnik'
                  ? [q('doneStep1'), q('donePreduzetnik'), q('doneStep3')]
                  : [q('doneStep1'), q('doneStep2'), q('doneStep3')],
              link: q('doneLink'),
            }}
          />
          <div className="mt-6 empty:hidden">
            <WhatsAppLink href={whatsapp} label={common('whatsapp')} />
          </div>
        </div>
      </div>
    );
  }

  const errorFor = (field: string): string | undefined => {
    const key = state.errors?.[field];
    return key ? t(key as 'fieldInvalid') : undefined;
  };

  const visible = (which: number): boolean => !hydrated || which === shown;

  return (
    <div className="container-site grid gap-10 pb-16 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16">
      <Aside
        eyebrow={q('eyebrow')}
        title={q('title')}
        promise={q('lead')}
        steps={STEP_LABELS.map((key) => q(key))}
        current={hydrated ? shown : 0}
      />

      <form
        ref={attach}
        action={action}
        onChange={save}
        onKeyDown={onKeyDown}
        onSubmit={onSubmit}
        className="bg-surface border-border flex flex-col gap-8 rounded-xl border p-6 md:p-10"
      >
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="site" value={site} />
        <input type="hidden" name="locale" value={locale} />
        {sourceUrl ? <input type="hidden" name="sourceUrl" value={sourceUrl} /> : null}
        <Honeypot startedAt={startedAt} />

        {!hydrated ? <p className="text-small text-ink-muted m-0">{q('allSteps')}</p> : null}

        {restored ? (
          <Alert tone="info" role="status">
            <p>{q('savedLocally')}</p>
            <p className="mt-2">
              <button
                type="button"
                onClick={forget}
                className="text-accent-text underline underline-offset-4"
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

        <Step n={1} title={q('heading1')} shown={visible(1)}>
          <p className="text-small text-ink-body bg-surface-sunken m-0 rounded-lg p-4">
            {q(entity === 'doo' ? 'hint1' : `hint1_${entity}`)}
          </p>
          <ChoiceGroup legend={q('entity')}>
            {ENTITY_KINDS.map((value) => (
              <ChoiceChip
                key={value}
                name="entity"
                value={value}
                label={q(`entityOptions.${value}`)}
                defaultChecked={value === openedAs}
                onChange={(event) => {
                  if (event.target.checked && isEntityKind(value)) {
                    setEntity(value);
                    setCompany(null);
                  }
                }}
              />
            ))}
          </ChoiceGroup>
          {/*
           * A d.o.o. is in APR's open register and is found by its number.
           * A preduzetnik is not in it at all, and a company that does not
           * exist yet has no number, so both simply type a name. Neither is
           * a fallback here: it is the ordinary case for them.
           */}
          {entity === 'doo' ? (
            <CompanyLookupField
              label={q('registryNumber')}
              hint={q('registryNumberHint')}
              companyLabel={q('companyName')}
              optionalLabel={t('optional')}
              messages={{
                pending: q('lookupPending'),
                notFound: q('notFound'),
                pibOnly: q('pibOnly'),
                invalid: q('invalidNumber'),
                notActive: q('notActive'),
                pib: common('pib'),
                mb: common('mb'),
              }}
              onFound={setCompany}
            />
          ) : (
            <Field
              id="q-company-typed"
              label={q(entity === 'new' ? 'plannedName' : 'tradeName')}
              hint={q(entity === 'new' ? 'plannedNameHint' : 'tradeNameHint')}
              optionalLabel={t('optional')}
            >
              {(props) => <Input {...props} name="company" autoComplete="organization" />}
            </Field>
          )}
          <ChoiceGroup legend={q('employees')}>
            {EMPLOYEE_BANDS.map((band) => (
              <ChoiceChip
                key={band}
                name="employees"
                value={band}
                label={q(`employeesOptions.${band}`)}
              />
            ))}
          </ChoiceGroup>
          <Field id="q-activity" label={q('activity')} optionalLabel={t('optional')}>
            {(props) => (
              <Textarea
                {...props}
                name="activity"
                rows={3}
                maxLength={600}
                placeholder={q('activityPlaceholder')}
              />
            )}
          </Field>
        </Step>

        <Step n={2} title={q('heading2')} shown={visible(2)}>
          <ChoiceGroup legend={q('heading2')} hideLegend>
            <div className="grid w-full gap-3 sm:grid-cols-2">
              {NEEDS_BY_ENTITY[entity].map((value) => (
                <ChoiceChip
                  key={value}
                  name="need"
                  value={value}
                  label={q(`needOptions.${value}`)}
                  description={q(`needDescriptions.${value}`)}
                  className="w-full"
                />
              ))}
            </div>
          </ChoiceGroup>
          <Field id="q-one-sentence" label={q('oneSentence')} optionalLabel={t('optional')}>
            {(props) => (
              <Textarea
                {...props}
                name="oneSentence"
                rows={3}
                maxLength={400}
                placeholder={q('oneSentencePlaceholder')}
                defaultValue={asked}
              />
            )}
          </Field>
        </Step>

        <Step n={3} title={q('heading3')} shown={visible(3)}>
          <ChoiceGroup legend={q('currentAccountant')}>
            {CURRENT_ACCOUNTANT.map((value) => (
              <ChoiceChip
                key={value}
                name="currentAccountant"
                value={value}
                label={q(`accountantOptions.${value}`)}
              />
            ))}
          </ChoiceGroup>
          <ChoiceGroup legend={q('vatStatus')}>
            {VAT_OFFERED.map((value) => (
              <ChoiceChip
                key={value}
                name="vatStatus"
                value={value}
                label={q(`vatOptions.${value}`)}
              />
            ))}
          </ChoiceGroup>
          <ChoiceGroup legend={q('problems')} hint={q('problemsHint')}>
            {PROBLEMS_BY_ENTITY[entity].map((value) => (
              <ChoiceChip
                key={value}
                type="checkbox"
                name="problems"
                value={value}
                label={q(`problemOptions.${value}`)}
              />
            ))}
          </ChoiceGroup>
        </Step>

        <Step n={4} title={q('heading4')} shown={visible(4)}>
          <p className="text-small text-ink-body m-0">
            {q(entity === 'preduzetnik' ? 'hint4_preduzetnik' : 'hint4')}
          </p>
          {hydrated ? (
            <>
              <FileDrop asks={asksFor(entity, asks)} />
              <p className="text-small text-ink-muted m-0">{q('documentsNote')}</p>
            </>
          ) : (
            <Alert tone="info" role="status">
              <p>{q('uploadsNeedScript')}</p>
            </Alert>
          )}
        </Step>

        <Step n={5} title={q('heading5')} shown={visible(5)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="q-name" label={t('name')} required error={errorFor('name')}>
              {(props) => <Input {...props} name="name" autoComplete="name" />}
            </Field>
            <Field id="q-email" label={t('email')} required error={errorFor('email')}>
              {(props) => (
                <Input
                  {...props}
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                />
              )}
            </Field>
          </div>

          <Summary
            heading={q('sending')}
            company={company?.name ?? null}
            documents={q('documentCount', { count: documents })}
          />

          <ConsentCheckbox
            id="q-consent"
            label={t('consent')}
            error={errorFor('consent')}
            privacyHref={privacyHref}
            privacyLabel={t('privacyLabel')}
          />
          <ConsentCheckbox
            id="q-newsletter"
            name="newsletterOptIn"
            label={t('newsletterOptIn')}
            required={false}
          />
        </Step>

        <div className="border-border flex flex-wrap items-center justify-between gap-3 border-t pt-6">
          {hydrated && shown > 1 ? (
            <Button type="button" variant="secondary" onClick={() => goTo(shown - 1)}>
              {q('previousStep')}
            </Button>
          ) : (
            <span />
          )}
          {hydrated && shown < TOTAL ? (
            <Button type="button" onClick={() => goTo(shown + 1)} arrow>
              {q('nextStep')}
            </Button>
          ) : null}
          {!hydrated || shown === TOTAL ? (
            <Button type="submit" disabled={pending} arrow>
              {pending ? t('submitting') : q('submit')}
            </Button>
          ) : null}
        </div>
        {keptMonths ? (
          <p className="text-small text-ink-muted m-0">{t('kept', { months: keptMonths })}</p>
        ) : null}
      </form>
    </div>
  );
}

/**
 * The column beside the form: what this is, how long it takes, which step
 * is on screen, and what happens after. The step list is here and not in
 * the page because only the form knows which step is showing; with
 * scripting off there is no current step and the list is a contents page.
 */
function Aside({
  eyebrow,
  title,
  promise,
  steps,
  current,
}: {
  eyebrow: string;
  title: string;
  promise: string;
  steps: string[];
  current: number;
}) {
  const percent = current ? Math.round((current / steps.length) * 100) : 0;
  return (
    <aside className="lg:sticky lg:top-8 lg:self-start">
      <p className="label text-accent-text m-0">{eyebrow}</p>
      <h1 className="text-h2 text-ink mt-3 [line-height:var(--leading-h2)]">{title}</h1>

      {current ? (
        <div className="bg-border mt-6 h-1 w-full overflow-hidden rounded-pill">
          <div
            className="bg-accent h-full rounded-pill transition-[width] duration-300"
            style={{ width: `${String(percent)}%` }}
          />
        </div>
      ) : null}

      <ol className="mt-6 flex list-none flex-col gap-1 p-0">
        {steps.map((label, index) => {
          const n = index + 1;
          const done = current > 0 && n < current;
          const here = n === current;
          return (
            <li
              key={label}
              aria-current={here ? 'step' : undefined}
              className={cn(
                'text-small flex items-center gap-3 rounded-lg px-3 py-2',
                here ? 'bg-surface text-ink font-medium' : 'text-ink-body',
                !here && !done && current > 0 && 'text-ink-muted',
              )}
            >
              <span
                className={cn(
                  'text-caption inline-flex size-6 shrink-0 items-center justify-center rounded-full font-semibold',
                  done && 'bg-accent text-accent-ink',
                  here && 'bg-ink text-bg',
                  !done && !here && 'border-border text-ink-muted bg-surface border',
                )}
              >
                {done ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : n}
              </span>
              {label}
            </li>
          );
        })}
      </ol>

      <p className="text-small text-ink-muted mt-8">{promise}</p>
    </aside>
  );
}

/**
 * What the office is about to receive, in one line, so the last thing a
 * visitor reads before sending is what they are sending.
 */
function Summary({
  heading,
  company,
  documents,
}: {
  heading: string;
  company: string | null;
  documents: string;
}) {
  const parts = [company, documents].filter((part): part is string => Boolean(part));
  return (
    <div className="bg-surface-sunken rounded-lg p-4">
      <p className="text-small text-ink m-0 font-medium">{heading}</p>
      <p className="text-small text-ink-body m-0 mt-1">{parts.join(' · ')}</p>
    </div>
  );
}

function Done({
  ref,
  href,
  labels,
}: {
  ref: (node: HTMLDivElement | null) => void;
  href: string;
  labels: { title: string; body: string; steps: string[]; link: string };
}) {
  return (
    <div ref={ref} role="status">
      <span
        aria-hidden
        className="bg-accent text-accent-ink mb-6 inline-flex size-14 items-center justify-center rounded-full"
      >
        <Check className="size-7" strokeWidth={2.6} />
      </span>
      <h2 className="text-h2 text-ink [line-height:var(--leading-h2)]">{labels.title}</h2>
      <p className="text-lead text-ink-body mt-3">{labels.body}</p>
      <ol className="text-body text-ink-body mt-6 flex list-decimal flex-col gap-2 ps-5">
        {labels.steps.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
      <p className="mt-6">
        <Link href={href} className="text-accent-text underline underline-offset-4">
          {labels.link} →
        </Link>
      </p>
    </div>
  );
}

function Step({
  n,
  title,
  shown,
  children,
}: {
  n: number;
  title: string;
  shown: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      hidden={!shown}
      aria-labelledby={`q-step-${String(n)}`}
      className={cn('flex flex-col gap-5', !shown && 'hidden')}
    >
      <h2 id={`q-step-${String(n)}`} className="text-28 text-ink [line-height:var(--leading-h3)]">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** "Jelena Petrović" becomes "Jelena". An address with no name stays empty. */
function firstName(value: string): string {
  return value.trim().split(/\s+/)[0] ?? '';
}

function firstStepWithError(errors: Record<string, string> | undefined): number | null {
  if (!errors) return null;
  const steps = Object.keys(errors)
    .map((field) => STEP_OF_FIELD[field])
    .filter((value): value is number => typeof value === 'number');
  return steps.length ? Math.min(...steps) : null;
}
