import { Check, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { Section, SectionHeading } from './section';
import { cn } from '@/lib/cn';
import type { LinkLike } from './types';

export interface PricingPlan {
  name: string;
  price: string;
  period?: string | null;
  description?: string | null;
  includes?: { item: string }[] | null;
  excludes?: { item: string }[] | null;
  cta?: LinkLike | null;
  highlighted?: boolean | null;
  mostChosen?: boolean | null;
}

export interface PricingProps {
  variant?: 'columns' | 'comparison' | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  plans: PricingPlan[];
  note?: string | null;
  faq?: { question: string; answer: string }[] | null;
  labels: { includes: string; excludes: string; mostChosen: string };
  anchor?: string | null;
}

/**
 * Prices with the middle plan marked, what each one leaves out written next to
 * what it includes, and the questions underneath. Nothing is preselected and
 * nothing counts down.
 */
export function Pricing({
  variant = 'columns',
  eyebrow,
  heading,
  intro,
  plans,
  note,
  faq,
  labels,
  anchor,
}: PricingProps) {
  return (
    <Section anchor={anchor}>
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />

      {variant === 'comparison' ? (
        <Table>
          <THead>
            <TR>
              <TH>{''}</TH>
              {plans.map((plan) => (
                <TH key={plan.name} className={plan.highlighted ? 'text-ink' : undefined}>
                  {plan.name}
                  {plan.mostChosen ? (
                    <Badge tone="accent" className="ms-2">
                      {labels.mostChosen}
                    </Badge>
                  ) : null}
                </TH>
              ))}
            </TR>
          </THead>
          <TBody>
            <TR>
              <TD className="font-medium">{''}</TD>
              {plans.map((plan) => (
                <TD key={plan.name} className="font-heading text-xl">
                  {plan.price}
                  {plan.period ? (
                    <span className="text-sm text-ink-body"> / {plan.period}</span>
                  ) : null}
                </TD>
              ))}
            </TR>
            {collectFeatures(plans).map((feature) => (
              <TR key={feature}>
                <TD className="font-medium">{feature}</TD>
                {plans.map((plan) => {
                  const has = (plan.includes ?? []).some((entry) => entry.item === feature);
                  return (
                    <TD key={`${plan.name}-${feature}`}>
                      <span className="flex items-center gap-2">
                        {has ? (
                          <Check className="size-4 text-success" aria-hidden />
                        ) : (
                          <Minus className="size-4 text-ink-muted" aria-hidden />
                        )}
                        <span className="sr-only">{has ? labels.includes : labels.excludes}</span>
                      </span>
                    </TD>
                  );
                })}
              </TR>
            ))}
          </TBody>
        </Table>
      ) : (
        <ul className="grid gap-6 md:grid-cols-3 md:items-start">
          {plans.map((plan) => (
            <li
              key={plan.name}
              className={cn(
                'flex h-full flex-col rounded-[var(--radius-lg)] border bg-surface p-6',
                plan.highlighted
                  ? 'border-accent shadow-[var(--shadow)] md:-mt-2 md:pb-8'
                  : 'border-border',
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-xl">{plan.name}</h3>
                {plan.mostChosen ? <Badge tone="accent">{labels.mostChosen}</Badge> : null}
              </div>

              <p className="mt-4 font-heading text-3xl tabular">
                {plan.price}
                {plan.period ? (
                  <span className="text-base font-normal text-ink-body"> / {plan.period}</span>
                ) : null}
              </p>

              {plan.description ? (
                <p className="mt-3 text-sm text-ink-body">{plan.description}</p>
              ) : null}

              {plan.includes?.length ? (
                <>
                  <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-ink-body">
                    {labels.includes}
                  </p>
                  <ul className="mt-2 flex flex-col gap-2 text-sm">
                    {plan.includes.map((entry) => (
                      <li key={entry.item} className="flex gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                        <span>{entry.item}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}

              {plan.excludes?.length ? (
                <>
                  <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-ink-body">
                    {labels.excludes}
                  </p>
                  <ul className="mt-2 flex flex-col gap-2 text-sm text-ink-body">
                    {plan.excludes.map((entry) => (
                      <li key={entry.item} className="flex gap-2">
                        <Minus className="mt-0.5 size-4 shrink-0" aria-hidden />
                        <span>{entry.item}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}

              {plan.cta?.label && plan.cta.href ? (
                <Button
                  asChild
                  block
                  variant={plan.highlighted ? 'primary' : 'secondary'}
                  className="mt-auto pt-0 [&]:mt-8"
                >
                  <a href={plan.cta.href}>{plan.cta.label}</a>
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      {note ? <p className="measure mt-8 text-sm text-ink-body">{note}</p> : null}

      {faq?.length ? (
        <dl className="measure mt-12 flex flex-col gap-6 border-t border-border pt-8">
          {faq.map((item) => (
            <div key={item.question}>
              <dt className="font-medium">{item.question}</dt>
              <dd className="mt-1 text-sm text-ink-body">{item.answer}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </Section>
  );
}

function collectFeatures(plans: PricingPlan[]): string[] {
  const seen = new Set<string>();
  for (const plan of plans) {
    for (const entry of plan.includes ?? []) seen.add(entry.item);
    for (const entry of plan.excludes ?? []) seen.add(entry.item);
  }
  return [...seen];
}
