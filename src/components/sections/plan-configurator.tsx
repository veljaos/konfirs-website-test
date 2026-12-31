'use client';

import * as React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import { eachAt, stepsAbove, total, type Choice } from '@/lib/prices/configure';
import { useUrlState } from '@/lib/url-state';

type State = 'included' | 'available' | 'no';

export interface ConfiguratorPlan {
  key: string;
  name: string;
  net: number | null;
  period: string;
}

/** Something that is switched on: a module, or an add-on without a number. */
export interface ConfiguratorSwitch {
  key: string;
  name: string;
  states: Record<string, State>;
  net: number | null;
  period: string;
}

/** Something there is a number of: a limit that can be raised, or an add-on by the piece. */
export interface ConfiguratorNumber {
  key: string;
  name: string;
  unit: string;
  states: Record<string, State>;
  /** For a limit: how much each package has, and how much one step adds. */
  has?: Record<string, number | 'unlimited'>;
  step?: number;
  net: Record<string, number | null>;
  period: string;
  higher: { from: number; each: number | null }[];
}

export interface ConfiguratorData {
  plans: ConfiguratorPlan[];
  switches: ConfiguratorSwitch[];
  numbers: ConfiguratorNumber[];
  /** 0.2, or 0 where no VAT is charged. */
  vatRate: number;
  /** For the way amounts are written. */
  language: string;
  enquiryHref: string;
  labels: {
    heading: string;
    plan: string;
    modules: string;
    numbers: string;
    numbersHint: string;
    inPlan: string;
    summary: string;
    included: string;
    added: string;
    unavailable: string;
    total: string;
    net: string;
    gross: string;
    periods: Record<string, string>;
    priceInWriting: string;
    enquire: string;
    reset: string;
  };
}

/**
 * Pick a package, switch on the modules, say how much of what is needed, and
 * read back what that is.
 *
 * The table answers "what are the packages"; this answers "what would mine
 * be". Everything it offers is what the catalogue has, so a module added in
 * the admin is here too. It writes a total only when every part has a price.
 *
 * The whole choice is in the address, so it can be sent to a colleague, and
 * the enquiry button carries it into the form.
 */
export function PlanConfigurator({
  plans,
  switches,
  numbers,
  vatRate,
  language,
  enquiryHref,
  labels,
}: ConfiguratorData) {
  const first = plans[0]?.key ?? '';
  const [values, update] = useUrlState({ paket: first, moduli: '', kolicine: '' });
  const plan = plans.find((one) => one.key === values.paket) ?? plans[0];
  if (!plan) return null;

  const on = values.moduli.split(',').filter(Boolean);
  const asked = new Map(
    values.kolicine
      .split(',')
      .map((one) => one.split(':'))
      .filter((one): one is [string, string] => one.length === 2 && Number(one[1]) > 0)
      .map(([key, count]) => [key, Math.min(1_000_000, Math.floor(Number(count)))]),
  );
  const ask = (key: string, count: number) => {
    const next = new Map(asked);
    if (count > 0) next.set(key, count);
    else next.delete(key);
    update({ kolicine: [...next].map(([one, many]) => `${one}:${String(many)}`).join(',') });
  };

  const money = (amount: number) =>
    `${new Intl.NumberFormat(language, { maximumFractionDigits: 0 }).format(amount)}\u00a0RSD`;
  const count = (amount: number) => new Intl.NumberFormat(language).format(amount);

  const picked = switches.filter(
    (one) =>
      one.states[plan.key] === 'included' ||
      (one.states[plan.key] === 'available' && on.includes(one.key)),
  );
  const amounts = numbers
    .filter((one) => (one.states[plan.key] ?? 'no') === 'available' && asked.has(one.key))
    .map((one) => {
      const many = asked.get(one.key) ?? 0;
      const quantity = one.has ? stepsAbove(many, one.has[plan.key], one.step ?? 1) : many;
      return {
        ...one,
        many,
        quantity,
        each: eachAt(many, one.net[plan.key] ?? null, one.higher),
      };
    });

  const parts: Choice[] = [
    { key: plan.key, each: plan.net, period: plan.period, quantity: 1 },
    ...picked.map((one) => ({
      key: one.key,
      each: one.states[plan.key] === 'included' ? 0 : one.net,
      period: one.period,
      quantity: 1,
    })),
    ...amounts.map(({ key, each, period, quantity }) => ({ key, each, period, quantity })),
  ];
  const sum = total(parts);

  const summary = [
    `${labels.plan}: ${plan.name}`,
    ...picked.map(
      (one) =>
        `${one.name}: ${one.states[plan.key] === 'included' ? labels.included : labels.added}`,
    ),
    ...amounts.map(
      (one) => `${one.name}: ${[count(one.many), one.unit].filter(Boolean).join(' ')}`,
    ),
  ].join('\n');
  const href = `${enquiryHref}${enquiryHref.includes('?') ? '&' : '?'}paket=${encodeURIComponent(
    plan.name,
  )}&poruka=${encodeURIComponent(summary)}#upit`;

  return (
    <div
      data-configurator
      className="border-border bg-surface depth-rest mt-10 rounded-[var(--radius-lg)] border p-5 md:p-8"
    >
      <h3 className="font-heading text-xl">{labels.heading}</h3>

      <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        <div className="flex flex-col gap-6">
          <fieldset>
            <legend className="text-small text-ink mb-2 font-medium">{labels.plan}</legend>
            <div className="border-border-control bg-surface-sunken grid gap-1 rounded-[var(--radius)] border p-1 sm:grid-flow-col sm:auto-cols-fr">
              {plans.map((one) => (
                <label
                  key={one.key}
                  className={cn(
                    'flex min-h-11 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] px-3 text-center text-sm font-medium',
                    'focus-within:ring-accent/30 focus-within:ring-2',
                    one.key === plan.key
                      ? 'bg-surface text-ink border-border-control border'
                      : 'text-ink-body hover:text-ink',
                  )}
                >
                  <input
                    type="radio"
                    name="configurator-plan"
                    value={one.key}
                    checked={one.key === plan.key}
                    onChange={() => {
                      update({ paket: one.key });
                    }}
                    className="sr-only"
                  />
                  {one.name}
                </label>
              ))}
            </div>
          </fieldset>

          {switches.length ? (
            <fieldset>
              <legend className="text-small text-ink mb-2 font-medium">{labels.modules}</legend>
              <ul className="flex flex-col gap-2">
                {switches.map((one) => {
                  const state = one.states[plan.key] ?? 'no';
                  return (
                    <li key={one.key}>
                      <label
                        className={cn(
                          'border-border-control flex min-h-13 items-center gap-3 rounded-[var(--radius)] border p-3 text-sm',
                          state === 'no' ? 'opacity-60' : 'hover:border-accent cursor-pointer',
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={
                            state === 'included' || (state === 'available' && on.includes(one.key))
                          }
                          disabled={state !== 'available'}
                          onChange={() => {
                            const next = on.includes(one.key)
                              ? on.filter((key) => key !== one.key)
                              : [...on, one.key];
                            update({ moduli: next.join(',') });
                          }}
                          className="size-5 shrink-0 accent-[var(--accent)]"
                        />
                        <span className="text-ink flex-1">{one.name}</span>
                        <span className="text-ink-muted text-xs">
                          {state === 'included'
                            ? labels.included
                            : state === 'no'
                              ? labels.unavailable
                              : one.net !== null
                                ? `${money(one.net)} ${labels.periods[one.period] ?? ''}`
                                : ''}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          ) : null}

          {numbers.length ? (
            <fieldset>
              <legend className="text-small text-ink font-medium">{labels.numbers}</legend>
              <p className="text-ink-muted mt-1 mb-3 text-xs">{labels.numbersHint}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                {numbers.map((one) => {
                  const state = one.states[plan.key] ?? 'no';
                  const has = one.has?.[plan.key];
                  return (
                    <label key={one.key} className="flex flex-col gap-2 text-sm">
                      <span className="text-ink">
                        {one.name}
                        {one.unit ? <span className="text-ink-muted"> ({one.unit})</span> : null}
                      </span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        value={state === 'available' ? (asked.get(one.key) ?? '') : ''}
                        disabled={state !== 'available'}
                        placeholder={
                          state === 'included'
                            ? labels.included
                            : state === 'no'
                              ? labels.unavailable
                              : '0'
                        }
                        onChange={(event) => {
                          ask(one.key, Math.max(0, Math.floor(Number(event.target.value) || 0)));
                        }}
                        className="border-border-control bg-surface tabular min-h-13 rounded-[var(--radius)] border px-4 disabled:opacity-60"
                        data-numeric
                      />
                      {typeof has === 'number' ? (
                        <span className="text-ink-muted text-xs">
                          {labels.inPlan.replace('{count}', count(has))}
                        </span>
                      ) : null}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ) : null}
        </div>

        <aside className="border-border bg-surface-sunken depth-rest rounded-[var(--radius-lg)] border p-5">
          <h4 className="text-ink-body text-sm font-semibold">{labels.summary}</h4>
          <p className="font-heading mt-2 text-lg">{plan.name}</p>
          <div aria-live="polite">
            {sum ? (
              <dl className="mt-1">
                <dt className="sr-only">{labels.total}</dt>
                {sum.map((one) => (
                  <dd key={one.period} className="text-ink tabular text-lg font-medium" data-total>
                    <span data-for="company">
                      {money(one.net)}{' '}
                      <span className="text-ink-body text-sm font-normal">
                        {labels.periods[one.period] ?? ''} {vatRate ? labels.net : ''}
                      </span>
                    </span>
                    <span data-for="person">
                      {money(Math.round(one.net * (1 + vatRate)))}{' '}
                      <span className="text-ink-body text-sm font-normal">
                        {labels.periods[one.period] ?? ''} {vatRate ? labels.gross : ''}
                      </span>
                    </span>
                  </dd>
                ))}
              </dl>
            ) : (
              <p className="text-ink-body mt-1 text-sm">{labels.priceInWriting}</p>
            )}
          </div>

          <ul className="mt-4 flex flex-col gap-1 text-sm">
            {picked.map((one) => (
              <li key={one.key} className="text-ink-body flex items-start gap-2">
                <Check aria-hidden strokeWidth={2.5} className="text-accent mt-1 size-3.5" />
                <span className="flex-1">{one.name}</span>
                <span className="text-ink-muted text-xs">
                  {one.states[plan.key] === 'included' ? labels.included : labels.added}
                </span>
              </li>
            ))}
            {amounts.map((one) => (
              <li key={one.key} className="text-ink-body flex items-baseline justify-between gap-3">
                <span>{one.name}</span>
                <span className="tabular text-ink" data-numeric>
                  {count(one.many)} {one.unit}
                </span>
              </li>
            ))}
          </ul>

          <Button asChild className="mt-5 w-full">
            <a href={href}>{labels.enquire}</a>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-2 w-full"
            onClick={() => {
              update({ paket: first, moduli: '', kolicine: '' });
            }}
          >
            {labels.reset}
          </Button>
        </aside>
      </div>
    </div>
  );
}
