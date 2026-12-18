'use client';

import * as React from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { Section, SectionHeading } from './section';

/**
 * The two taps, as a thing somebody can actually do.
 *
 * Four screenshots used to stand here, under a heading promising that a
 * whole month is two taps. A picture of a button is not a button. Here the
 * visitor presses them: the invoice is approved and the payroll confirmed,
 * and the trial balance beside them answers each time.
 *
 * All of it is invented and all of it runs in the browser: nothing is sent
 * anywhere and nothing is kept, which the note under it says out loud. The
 * accounts and the amounts are a demonstration, not anybody's books.
 *
 * It works from the keyboard like any two buttons, every change is
 * announced through a live region rather than by colour, and with
 * prefers-reduced-motion the figures change without counting.
 */
type Step = 'start' | 'invoice' | 'payroll';

interface Posting {
  account: string;
  name: string;
  debit: number;
  credit: number;
}

const INVOICE_POSTINGS: Posting[] = [
  { account: '435', name: 'Dobavljači u zemlji', debit: 0, credit: 72000 },
  { account: '270', name: 'PDV u primljenim fakturama', debit: 12000, credit: 0 },
  { account: '513', name: 'Troškovi materijala', debit: 60000, credit: 0 },
];

const PAYROLL_POSTINGS: Posting[] = [
  { account: '520', name: 'Troškovi zarada', debit: 184000, credit: 0 },
  { account: '450', name: 'Obaveze za neto zarade', debit: 0, credit: 132000 },
  { account: '481', name: 'Obaveze za poreze i doprinose', debit: 0, credit: 52000 },
];

export function TouchDemo({
  eyebrow,
  heading,
  intro,
  anchor,
  labels,
}: {
  eyebrow?: string | null;
  heading: string;
  intro?: string | null;
  anchor?: string | null;
  labels: {
    invoiceTitle: string;
    invoiceFrom: string;
    invoiceAmount: string;
    invoiceWaiting: string;
    invoicePosted: string;
    approve: string;
    payrollTitle: string;
    payrollPeriod: string;
    payrollWaiting: string;
    payrollPosted: string;
    confirm: string;
    ledger: string;
    account: string;
    debit: string;
    credit: string;
    empty: string;
    again: string;
    note: string;
    announceInvoice: string;
    announcePayroll: string;
    announceReset: string;
  };
}) {
  const [step, setStep] = React.useState<Step>('start');

  const rows: Posting[] =
    step === 'start'
      ? []
      : step === 'invoice'
        ? INVOICE_POSTINGS
        : [...INVOICE_POSTINGS, ...PAYROLL_POSTINGS];

  const money = new Intl.NumberFormat('sr-RS', { maximumFractionDigits: 0 });
  const announcement =
    step === 'invoice'
      ? labels.announceInvoice
      : step === 'payroll'
        ? labels.announcePayroll
        : labels.announceReset;

  return (
    <Section anchor={anchor} tone="sunken">
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <div className="flex flex-col gap-4">
          {/* The invoice. */}
          <article className="border-border bg-surface depth-rest rounded-[var(--radius-lg)] border p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-heading text-lg">{labels.invoiceTitle}</h3>
                <p className="text-ink-body text-sm">{labels.invoiceFrom}</p>
              </div>
              <Badge tone={step === 'start' ? 'warning' : 'success'}>
                {step === 'start' ? labels.invoiceWaiting : labels.invoicePosted}
              </Badge>
            </div>
            <p className="font-heading tabular mt-3 text-2xl" data-numeric>
              {labels.invoiceAmount}
            </p>
            <Button
              type="button"
              className="mt-4"
              disabled={step !== 'start'}
              onClick={() => {
                setStep('invoice');
              }}
            >
              {step === 'start' ? (
                labels.approve
              ) : (
                <>
                  <Check aria-hidden strokeWidth={2.5} />
                  {labels.invoicePosted}
                </>
              )}
            </Button>
          </article>

          {/* The payroll, which only makes sense after the first tap. */}
          <article
            className={cn(
              'border-border bg-surface depth-rest rounded-[var(--radius-lg)] border p-5',
              step === 'start' && 'opacity-60',
            )}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-heading text-lg">{labels.payrollTitle}</h3>
                <p className="text-ink-body text-sm">{labels.payrollPeriod}</p>
              </div>
              <Badge tone={step === 'payroll' ? 'success' : 'warning'}>
                {step === 'payroll' ? labels.payrollPosted : labels.payrollWaiting}
              </Badge>
            </div>
            <Button
              type="button"
              className="mt-4"
              disabled={step !== 'invoice'}
              onClick={() => {
                setStep('payroll');
              }}
            >
              {step === 'payroll' ? (
                <>
                  <Check aria-hidden strokeWidth={2.5} />
                  {labels.payrollPosted}
                </>
              ) : (
                labels.confirm
              )}
            </Button>
          </article>
        </div>

        {/* The trial balance, which answers each tap. */}
        <aside className="border-border bg-surface depth-rest rounded-[var(--radius-lg)] border p-5">
          <h3 className="text-ink-body text-xs font-semibold tracking-wide uppercase">
            {labels.ledger}
          </h3>
          {rows.length === 0 ? (
            <p className="text-ink-body mt-3 text-sm">{labels.empty}</p>
          ) : (
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr className="text-ink-muted text-left text-xs uppercase">
                  <th scope="col" className="pb-2 font-medium">
                    {labels.account}
                  </th>
                  <th scope="col" className="pb-2 text-end font-medium">
                    {labels.debit}
                  </th>
                  <th scope="col" className="pb-2 text-end font-medium">
                    {labels.credit}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={`${row.account}-${row.name}`} className="border-border border-t">
                    <th scope="row" className="py-2 text-start font-normal">
                      <span className="tabular text-ink-muted me-2" data-numeric>
                        {row.account}
                      </span>
                      {row.name}
                    </th>
                    <td className="tabular py-2 text-end" data-numeric>
                      {row.debit ? money.format(row.debit) : ''}
                    </td>
                    <td className="tabular py-2 text-end" data-numeric>
                      {row.credit ? money.format(row.credit) : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <p aria-live="polite" className="sr-only">
            {announcement}
          </p>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-4"
            disabled={step === 'start'}
            onClick={() => {
              setStep('start');
            }}
          >
            <RotateCcw aria-hidden strokeWidth={1.75} />
            {labels.again}
          </Button>
        </aside>
      </div>

      <p className="text-ink-muted measure mt-6 text-sm">{labels.note}</p>
    </Section>
  );
}
