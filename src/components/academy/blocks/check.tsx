'use client';

import * as React from 'react';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export interface CheckOption {
  text: string;
  correct: boolean;
  feedback: string | null;
}

/**
 * A question inside a lesson, to think about.
 *
 * Nothing is graded and nothing is recorded: this is not the test. The
 * feedback appears the moment an answer is chosen, which is the whole point
 * of putting a question in the middle of a text rather than at the end.
 *
 * The result is announced in a live region, so a reader using a screen reader
 * hears whether they were right without having to go looking for it.
 */
export function LessonCheck({
  prompt,
  kind,
  options,
  labels,
}: {
  prompt: string;
  kind: 'single' | 'multiple';
  options: CheckOption[];
  labels: { check: string; right: string; wrong: string; again: string };
}) {
  const [chosen, setChosen] = React.useState<Set<number>>(new Set());
  const [checked, setChecked] = React.useState(false);
  const name = React.useId();

  const correct = new Set(options.flatMap((option, index) => (option.correct ? [index] : [])));
  const right = chosen.size === correct.size && [...chosen].every((index) => correct.has(index));

  const toggle = (index: number) => {
    if (checked) return;
    setChosen((previous) => {
      if (kind === 'single') return new Set([index]);
      const next = new Set(previous);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  return (
    <div className="border-border bg-surface my-6 rounded-lg border p-5">
      <fieldset className="min-w-0 border-0 p-0">
        <legend className="font-medium">{prompt}</legend>
        <div className="mt-3 flex flex-col gap-2">
          {options.map((option, index) => {
            const picked = chosen.has(index);
            const show = checked && (picked || option.correct);
            return (
              <label
                key={option.text}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-sm border p-3',
                  !checked && picked && 'border-accent bg-accent-soft',
                  !checked && !picked && 'border-border hover:bg-surface-sunken',
                  checked && option.correct && 'border-success bg-success-soft',
                  checked && picked && !option.correct && 'border-danger bg-danger-soft',
                  checked && !show && 'border-border opacity-60',
                )}
              >
                <input
                  type={kind === 'single' ? 'radio' : 'checkbox'}
                  name={name}
                  checked={picked}
                  onChange={() => toggle(index)}
                  disabled={checked}
                  className="accent-accent mt-1 size-4"
                />
                <span className="min-w-0">
                  <span className="block">{option.text}</span>
                  {checked && show && option.feedback ? (
                    <span className="text-small text-ink-body mt-1 block">{option.feedback}</span>
                  ) : null}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {checked ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setChecked(false);
              setChosen(new Set());
            }}
          >
            {labels.again}
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            disabled={chosen.size === 0}
            onClick={() => setChecked(true)}
          >
            {labels.check}
          </Button>
        )}

        <p role="status" aria-live="polite" className="text-small flex items-center gap-2">
          {checked ? (
            right ? (
              <>
                <Check aria-hidden className="text-success size-4" />
                {labels.right}
              </>
            ) : (
              <>
                <X aria-hidden className="text-danger size-4" />
                {labels.wrong}
              </>
            )
          ) : null}
        </p>
      </div>
    </div>
  );
}
