'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { CalculatorShell } from './calculator-shell';
import { useUrlState } from './use-url-state';
import { assessIndependence, readTicked, writeTicked } from '@/lib/calculators/test-samostalnosti';
import type { CalculatorProps } from './types';

/**
 * The independence test: a checklist, not a sum.
 *
 * It replaces an article and a knowledge-base entry that both explained the
 * same nine criteria in prose. A reader with a contract in front of them
 * does not want to be told what the criteria are, they want to know which
 * of them are true of their own arrangement, and what that means. So the
 * criteria are the input and the verdict is the result.
 *
 * It computes nothing about tax: meeting the criteria changes who owes
 * what, and by how much depends on the contract. The result says which side
 * of the line the reader is on, and the caveat under it says the rest.
 */
export function IndependenceCalculator({
  settings,
  sendResult,
  questionnaireHref,
}: CalculatorProps) {
  const c = useTranslations('calc.independence');
  const criteria = settings?.criteria ?? [];
  const [values, update, shareHref] = useUrlState({ met: '' });

  const ticked = readTicked(values.met, criteria.length);
  const result = assessIndependence(ticked, settings?.threshold ?? 5);

  const toggle = (position: number) => {
    const next = [...ticked];
    next[position] = !next[position];
    update({ met: writeTicked(next) });
  };

  if (criteria.length === 0) {
    // No criteria typed in yet: an empty checklist is worse than a sentence
    // saying it is not ready, because an empty checklist answers "yes".
    return (
      <Alert tone="info" className="measure">
        <p>{c('noCriteria')}</p>
      </Alert>
    );
  }

  return (
    <CalculatorShell
      questionnaireHref={questionnaireHref}
      shareHref={shareHref}
      onReset={() => {
        update({ met: '' });
      }}
      inputs={
        <fieldset className="flex flex-col gap-3">
          <legend className="text-small text-ink mb-2 font-medium">{c('legend')}</legend>
          {criteria.map((text, position) => (
            <label
              key={text}
              className="border-border-control bg-surface hover:border-accent flex min-h-13 cursor-pointer items-start gap-3 rounded-[var(--radius)] border p-3 text-sm transition-colors"
            >
              <input
                type="checkbox"
                checked={ticked[position] ?? false}
                onChange={() => {
                  toggle(position);
                }}
                className="mt-0.5 size-5 shrink-0 accent-[var(--accent)]"
              />
              <span className="text-ink-body">{text}</span>
            </label>
          ))}
        </fieldset>
      }
      rows={[
        {
          label: c('resultVerdict'),
          value: result.passes ? c('passes') : c('fails'),
          strong: true,
        },
        {
          label: c('resultMet'),
          value: c('metOf', { met: result.met, total: result.total }),
        },
        { label: c('resultThreshold'), value: String(result.threshold) },
      ]}
      resultExtra={
        <div className="mt-4 flex flex-col gap-3">
          <Alert tone={result.passes ? 'success' : 'warning'}>
            <p>{result.passes ? c('passesNote') : c('failsNote')}</p>
          </Alert>
          {result.metPositions.length ? (
            <div>
              <p className="text-ink-body text-xs font-semibold tracking-wide uppercase">
                {c('metList')}
              </p>
              <ul className="text-ink-body mt-2 flex list-disc flex-col gap-1 ps-5 text-sm">
                {result.metPositions.map((position) => (
                  <li key={position}>{criteria[position]}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      }
      sendResult={sendResult}
    />
  );
}
