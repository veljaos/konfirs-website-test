'use client';

import * as React from 'react';
import { Check, Loader2 } from 'lucide-react';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { lookupCompany, type CompanyLookup } from '@/lib/apr/actions';

export interface FoundCompany {
  name: string;
  mb: string;
}

/**
 * The first thing the questionnaire asks, and in the ordinary case the only
 * thing it asks about the company.
 *
 * Eight digits is a matični broj, which the APR register turns into the
 * name, the seat and the legal form, shown back as a card to confirm. Nine
 * digits is a PIB, and the register's open data carries no tax numbers at
 * all, so that path says so plainly and asks for the name instead. So does
 * a number the register does not have: a company founded since last
 * month's file, or a sole trader, whom the register does not cover.
 *
 * Whichever was typed is posted as `registryNumber`, and the number is also
 * posted under the field it belongs in, `mb` or `pib`, so the office does
 * not have to work out which it was looking at.
 *
 * Without JavaScript there is no lookup and no card: the field and the
 * company name are both there, both optional, and the questionnaire still
 * posts.
 */
export function CompanyLookupField({
  label,
  hint,
  companyLabel,
  optionalLabel,
  messages,
  onFound,
}: {
  label: string;
  hint: string;
  companyLabel: string;
  optionalLabel: string;
  messages: {
    pending: string;
    notFound: string;
    pibOnly: string;
    invalid: string;
    notActive: string;
    pib: string;
    mb: string;
  };
  onFound: (company: FoundCompany | null) => void;
}) {
  const [typed, setTyped] = React.useState('');
  const [result, setResult] = React.useState<CompanyLookup | null>(null);
  const [busy, setBusy] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  // Only the newest answer counts: a slow lookup must not overwrite a fast
  // one for a number typed after it.
  const latest = React.useRef(0);

  const digits = typed.replace(/\D+/g, '');

  const onType = (value: string): void => {
    setTyped(value);
    if (timer.current) clearTimeout(timer.current);
    const asked = value.replace(/\D+/g, '');
    const ticket = latest.current + 1;
    latest.current = ticket;

    if (asked.length < 8) {
      setResult(null);
      setBusy(false);
      onFound(null);
      return;
    }

    setBusy(true);
    timer.current = setTimeout(() => {
      void lookupCompany(asked).then((answer) => {
        if (latest.current !== ticket) return;
        setResult(answer);
        setBusy(false);
        onFound(answer.status === 'found' ? { name: answer.name, mb: answer.mb } : null);
      });
    }, 400);
  };

  const found = result?.status === 'found' ? result : null;
  const asksForName = result !== null && result.status !== 'found';

  return (
    <div className="flex flex-col gap-4">
      <Field id="q-registry" label={label} hint={hint} optionalLabel={optionalLabel}>
        {(props) => (
          <Input
            {...props}
            name="registryNumber"
            inputMode="numeric"
            autoComplete="off"
            maxLength={20}
            value={typed}
            onChange={(event) => {
              onType(event.target.value);
            }}
          />
        )}
      </Field>

      {/* The number again, under the name the office reads it by. */}
      {digits.length === 8 ? <input type="hidden" name="mb" value={digits} /> : null}
      {digits.length === 9 ? <input type="hidden" name="pib" value={digits} /> : null}

      <div aria-live="polite">
        {busy ? (
          <p className="text-small text-ink-muted m-0 flex items-center gap-2">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            {messages.pending}
          </p>
        ) : null}

        {!busy && found ? (
          <div className="border-accent bg-accent-soft flex items-start gap-3 rounded-lg border-2 p-4">
            <span
              aria-hidden
              className="bg-accent text-accent-ink inline-flex size-6 shrink-0 items-center justify-center rounded-full"
            >
              <Check className="size-3.5" strokeWidth={3} />
            </span>
            <span className="min-w-0">
              <strong className="text-body text-ink block leading-snug font-medium">
                {found.name}
              </strong>
              <span className="text-small text-ink-body block leading-snug">{found.summary}</span>
              {/* The numbers, so a reader confirms the company by the thing
                  they typed rather than by the name alone. */}
              <span className="text-small text-ink-body tabular block leading-snug" data-numeric>
                {[
                  `${messages.mb} ${found.mb}`,
                  digits.length === 9 ? `${messages.pib} ${digits}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
              {!found.active ? (
                <span className="text-small text-ink block pt-1 leading-snug font-medium">
                  {messages.notActive}
                </span>
              ) : null}
            </span>
            <input type="hidden" name="company" value={found.name} />
          </div>
        ) : null}

        {!busy && result?.status === 'pib' ? (
          <p className="text-small text-ink-body m-0">{messages.pibOnly}</p>
        ) : null}
        {!busy && result?.status === 'not-found' ? (
          <p className="text-small text-ink-body m-0">{messages.notFound}</p>
        ) : null}
        {!busy && result?.status === 'invalid' && digits.length > 0 ? (
          <p className="text-small text-ink-body m-0">{messages.invalid}</p>
        ) : null}
      </div>

      {/*
       * The name is asked for only when the register could not supply it,
       * and is always in the markup for a browser without scripting, which
       * reaches neither branch.
       */}
      <noscript>
        <Field id="q-company-noscript" label={companyLabel} optionalLabel={optionalLabel}>
          {(props) => <Input {...props} name="company" autoComplete="organization" />}
        </Field>
      </noscript>
      {asksForName ? (
        <Field id="q-company" label={companyLabel} optionalLabel={optionalLabel}>
          {(props) => <Input {...props} name="company" autoComplete="organization" />}
        </Field>
      ) : null}
    </div>
  );
}
