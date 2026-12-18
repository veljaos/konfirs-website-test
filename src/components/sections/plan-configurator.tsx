'use client';

import * as React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import { useUrlState } from '@/lib/url-state';
import type { PriceExtra, PricePlan } from './price-list';

/**
 * Pick a package, pick the modules, say how many people will use it, and
 * read back what that is.
 *
 * The price list answers "what are the packages"; this answers "what would
 * mine be", which is the question somebody on a pricing page is actually
 * holding. It computes nothing that is not in the admin: while a price is
 * empty the summary lists the chosen items without amounts and says the
 * price comes in writing, which is what the rest of the page says too.
 *
 * The whole configuration is in the address, so it can be sent to a
 * colleague, and the enquiry button carries it into the form.
 */
export function PlanConfigurator({
  plans,
  extras,
  labels,
  enquiryHref,
}: {
  plans: PricePlan[];
  extras: PriceExtra[];
  labels: {
    heading: string;
    plan: string;
    modules: string;
    users: string;
    usersHint: string;
    summary: string;
    included: string;
    added: string;
    unavailable: string;
    priceInWriting: string;
    enquire: string;
    reset: string;
  };
  /** Where "Pošaljite upit za ovaj paket" goes, with the choice on it. */
  enquiryHref: string;
}) {
  const first = plans[0]?.key ?? '';
  // The configuration lives in the address, through the same hook the
  // calculators use: it is read once on arrival, so a link somebody was
  // sent opens on their choice, and written on every change, so the link
  // is always the thing on the screen.
  const [values, update] = useUrlState({ paket: first, moduli: '', korisnika: '2' });

  const planKey = plans.some((entry) => entry.key === values.paket) ? values.paket : first;
  const chosen = values.moduli
    .split(',')
    .filter((key) => key && extras.some((extra) => extra.key === key));
  const askedUsers = Number(values.korisnika);
  const users = Number.isInteger(askedUsers) && askedUsers > 0 ? Math.min(200, askedUsers) : 2;

  const setPlanKey = (key: string) => {
    update({ paket: key });
  };
  const setChosen = (next: string[]) => {
    update({ moduli: next.join(',') });
  };
  const setUsers = (count: number) => {
    update({ korisnika: String(count) });
  };

  const plan = plans.find((entry) => entry.key === planKey) ?? plans[0];
  const stateOf = (extra: PriceExtra): 'included' | 'available' | 'no' => {
    const found = extra.availability?.find((row) => row.plan === planKey);
    return found?.state ?? 'no';
  };

  const picked = extras.filter(
    (extra) => stateOf(extra) === 'included' || chosen.includes(extra.key),
  );

  const summaryText = [
    `${labels.plan}: ${plan?.name ?? ''}`,
    `${labels.users}: ${String(users)}`,
    ...picked.map(
      (extra) =>
        `${extra.label}: ${stateOf(extra) === 'included' ? labels.included : labels.added}`,
    ),
  ].join('\n');

  const href = `${enquiryHref}${enquiryHref.includes('?') ? '&' : '?'}paket=${encodeURIComponent(
    plan?.name ?? '',
  )}&poruka=${encodeURIComponent(summaryText)}#upit`;

  return (
    <div className="border-border bg-surface depth-rest mt-10 rounded-[var(--radius-lg)] border p-5 md:p-8">
      <h3 className="font-heading text-xl">{labels.heading}</h3>

      <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        <div className="flex flex-col gap-6">
          <fieldset>
            <legend className="text-small text-ink mb-2 font-medium">{labels.plan}</legend>
            <div className="border-border-control bg-surface-sunken grid gap-1 rounded-[var(--radius)] border p-1 sm:grid-flow-col sm:auto-cols-fr">
              {plans.map((entry) => (
                <label
                  key={entry.key}
                  className={cn(
                    'flex min-h-11 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] px-3 text-center text-sm font-medium',
                    'focus-within:ring-accent/30 focus-within:ring-2',
                    entry.key === planKey
                      ? 'bg-surface text-ink border-border-control border'
                      : 'text-ink-body hover:text-ink',
                  )}
                >
                  <input
                    type="radio"
                    name="configurator-plan"
                    value={entry.key}
                    checked={entry.key === planKey}
                    onChange={() => {
                      setPlanKey(entry.key);
                    }}
                    className="sr-only"
                  />
                  {entry.name}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-small text-ink mb-2 font-medium">{labels.modules}</legend>
            <ul className="flex flex-col gap-2">
              {extras.map((extra) => {
                const state = stateOf(extra);
                const on = state === 'included' || chosen.includes(extra.key);
                return (
                  <li key={extra.key}>
                    <label
                      className={cn(
                        'border-border-control flex min-h-13 items-center gap-3 rounded-[var(--radius)] border p-3 text-sm',
                        state === 'no' ? 'opacity-60' : 'hover:border-accent cursor-pointer',
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={on}
                        disabled={state !== 'available'}
                        onChange={() => {
                          setChosen(
                            chosen.includes(extra.key)
                              ? chosen.filter((key) => key !== extra.key)
                              : [...chosen, extra.key],
                          );
                        }}
                        className="size-5 shrink-0 accent-[var(--accent)]"
                      />
                      <span className="text-ink flex-1">{extra.label}</span>
                      <span className="text-ink-muted text-xs">
                        {state === 'included'
                          ? labels.included
                          : state === 'no'
                            ? labels.unavailable
                            : (extra.price ?? '')}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>

          <label className="flex max-w-xs flex-col gap-2">
            <span className="text-small text-ink font-medium">{labels.users}</span>
            <span className="text-ink-muted text-xs">{labels.usersHint}</span>
            <input
              type="number"
              min={1}
              max={200}
              value={users}
              onChange={(event) => {
                const next = Number(event.target.value);
                setUsers(Number.isInteger(next) && next > 0 ? Math.min(200, next) : 1);
              }}
              className="border-border-control bg-surface tabular min-h-13 rounded-[var(--radius)] border px-4"
              data-numeric
            />
          </label>
        </div>

        <aside className="border-border bg-surface-sunken depth-rest rounded-[var(--radius-lg)] border p-5">
          <h4 className="text-ink-body text-xs font-semibold tracking-wide uppercase">
            {labels.summary}
          </h4>
          <p className="font-heading mt-2 text-lg">{plan?.name}</p>
          {plan?.price ? (
            <p className="text-ink tabular mt-1" data-numeric>
              {plan.price} {plan.per ? <span className="text-ink-body">{plan.per}</span> : null}
            </p>
          ) : (
            <p className="text-ink-body mt-1 text-sm">{labels.priceInWriting}</p>
          )}

          <ul className="mt-4 flex flex-col gap-1 text-sm">
            <li className="text-ink-body flex items-baseline justify-between gap-3">
              <span>{labels.users}</span>
              <span className="tabular text-ink" data-numeric>
                {users}
              </span>
            </li>
            {picked.map((extra) => (
              <li key={extra.key} className="text-ink-body flex items-start gap-2">
                <Check aria-hidden strokeWidth={2.5} className="text-accent mt-1 size-3.5" />
                <span className="flex-1">{extra.label}</span>
                <span className="text-ink-muted text-xs">
                  {stateOf(extra) === 'included' ? labels.included : labels.added}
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
              update({ paket: first, moduli: '', korisnika: '2' });
            }}
          >
            {labels.reset}
          </Button>
        </aside>
      </div>
    </div>
  );
}
