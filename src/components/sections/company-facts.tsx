import * as React from 'react';
import { Section, SectionHeading } from './section';
import { CopyValue } from '@/components/ui/copy-value';

export interface CompanyFact {
  key: string;
  label: string;
  value: string;
  /** Whether the value is a number somebody will retype. */
  copyable?: boolean;
}

/**
 * The company's own numbers, in public.
 *
 * Every one of them comes from Naplata i predračun, which is the same place
 * the pro forma reads, so the page and the document cannot drift apart.
 * Each number has a copy button: a number on a screen is a number somebody
 * is about to retype into a bank, and a digit retyped wrong is a payment
 * that does not arrive.
 *
 * There is no telephone number here. That has not changed: Konfirs simply
 * does not publish one.
 */
export function CompanyFacts({
  eyebrow,
  heading,
  intro,
  note,
  facts,
  labels,
  anchor,
  spacing,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  note?: string | null;
  facts: CompanyFact[];
  labels: { copy: (what: string) => string; copied: string };
  anchor?: string | null;
  spacing?: 'normal' | 'tight' | 'loose' | null;
}) {
  if (!facts.length) return null;

  return (
    <Section anchor={anchor} spacing={spacing ?? 'normal'} tone="sunken">
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
      <dl className="border-border bg-surface mt-8 grid gap-px overflow-hidden rounded-xl border sm:grid-cols-2">
        {facts.map((fact) => (
          <div key={fact.key} className="bg-surface flex flex-col gap-1 p-5">
            <dt className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
              {fact.label}
            </dt>
            <dd className="text-ink">
              {fact.copyable ? (
                <CopyValue
                  value={fact.value}
                  label={labels.copy(fact.label)}
                  copiedLabel={labels.copied}
                />
              ) : (
                fact.value
              )}
            </dd>
          </div>
        ))}
      </dl>
      {note ? <p className="text-ink-body measure mt-6 text-sm">{note}</p> : null}
    </Section>
  );
}
