'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowDown, ArrowUp, FileText } from 'lucide-react';
import { ChoiceChip, ChoiceGroup } from '@/components/ui/choice-chip';
import { Input } from '@/components/ui/input';
import type { ShownQuestion } from '@/lib/academy/exam/attempt';

/**
 * One question, answered the same way wherever it is asked: in a lesson, in
 * a check, on the exam and in the three questions weeks later.
 *
 * Everything works with a keyboard and with a finger. Steps are moved with
 * two buttons and pairs are picked from a list, because dragging needs a
 * mouse and a steady hand and says nothing to a screen reader.
 */
export function QuestionField({
  question,
  value,
  onChange,
  disabled = false,
}: {
  question: ShownQuestion;
  value: unknown;
  onChange: (value: unknown) => void;
  disabled?: boolean;
}) {
  const t = useTranslations('academy');
  const name = useId();

  const before = (
    <>
      {question.situation ? (
        <p className="border-border-control bg-surface-sunken mb-4 rounded-[var(--radius-sm)] border p-4 whitespace-pre-line">
          {question.situation}
        </p>
      ) : null}
      {question.document ? (
        <p className="mb-4">
          <a
            href={`/api/akademija/fajl/${String(question.document.id)}`}
            target="_blank"
            rel="noreferrer noopener"
            className="text-accent-text inline-flex items-center gap-2 font-medium underline underline-offset-4"
          >
            <FileText aria-hidden className="size-4" />
            {t('questionDocument', { title: question.document.title })}
          </a>
        </p>
      ) : null}
    </>
  );

  switch (question.type) {
    case 'single':
    case 'multiple': {
      const many = question.type === 'multiple';
      const chosen = many ? (Array.isArray(value) ? (value as number[]) : []) : [];
      return (
        <div>
          {before}
          <ChoiceGroup legend={question.prompt}>
            {question.options.map((option, position) => (
              <ChoiceChip
                key={position}
                name={name}
                value={String(position)}
                label={option}
                type={many ? 'checkbox' : 'radio'}
                checked={
                  many
                    ? chosen.includes(position)
                    : value !== undefined && value !== null && Number(value) === position
                }
                onChange={(event) => {
                  if (disabled) return;
                  if (!many) {
                    onChange(position);
                    return;
                  }
                  const next = new Set(chosen);
                  if (event.currentTarget.checked) next.add(position);
                  else next.delete(position);
                  onChange([...next].sort((a, b) => a - b));
                }}
              />
            ))}
          </ChoiceGroup>
        </div>
      );
    }

    case 'order': {
      const order = Array.isArray(value)
        ? (value as number[])
        : question.options.map((_, position) => position);
      const move = (at: number, by: number) => {
        const next = [...order];
        const [one] = next.splice(at, 1);
        next.splice(at + by, 0, one as number);
        onChange(next);
      };
      return (
        <fieldset className="min-w-0 border-0 p-0" disabled={disabled}>
          {before}
          <legend className="text-ink font-medium">{question.prompt}</legend>
          <p className="text-small text-ink-body mt-1">{t('questionOrderHint')}</p>
          <ol className="mt-3 flex flex-col gap-2">
            {order.map((position, at) => {
              const text = question.options[position] ?? '';
              return (
                <li
                  key={position}
                  className="border-border bg-surface flex items-center gap-3 rounded-[var(--radius-sm)] border p-2 ps-4"
                >
                  <span className="text-ink-muted tabular-nums">{at + 1}.</span>
                  <span className="min-w-0 flex-1">{text}</span>
                  <button
                    type="button"
                    className="border-border-control inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border disabled:opacity-40"
                    disabled={disabled || at === 0}
                    aria-label={t('questionMoveUp', { text })}
                    onClick={() => move(at, -1)}
                  >
                    <ArrowUp aria-hidden className="size-4" />
                  </button>
                  <button
                    type="button"
                    className="border-border-control inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border disabled:opacity-40"
                    disabled={disabled || at === order.length - 1}
                    aria-label={t('questionMoveDown', { text })}
                    onClick={() => move(at, 1)}
                  >
                    <ArrowDown aria-hidden className="size-4" />
                  </button>
                </li>
              );
            })}
          </ol>
        </fieldset>
      );
    }

    case 'match':
    case 'classify': {
      const given = question.items.map((_, at) =>
        Array.isArray(value) ? ((value as (number | null)[])[at] ?? null) : null,
      );
      return (
        <fieldset className="min-w-0 border-0 p-0" disabled={disabled}>
          {before}
          <legend className="text-ink font-medium">{question.prompt}</legend>
          <ul className="mt-3 flex flex-col gap-3">
            {question.items.map((item, at) => (
              <li
                key={at}
                className="border-border bg-surface grid gap-2 rounded-[var(--radius-sm)] border p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center"
              >
                <label htmlFor={`${name}-${String(at)}`}>{item}</label>
                <select
                  id={`${name}-${String(at)}`}
                  className="border-border-control bg-surface text-ink min-h-11 w-full rounded-[var(--radius-sm)] border px-3"
                  value={given[at] === null ? '' : String(given[at])}
                  onChange={(event) => {
                    const next = [...given];
                    next[at] =
                      event.currentTarget.value === '' ? null : Number(event.currentTarget.value);
                    onChange(next);
                  }}
                >
                  <option value="">{t('questionPick')}</option>
                  {question.options.map((option, position) => (
                    <option key={position} value={position}>
                      {option}
                    </option>
                  ))}
                </select>
              </li>
            ))}
          </ul>
        </fieldset>
      );
    }

    default: {
      const written = value === undefined || value === null ? '' : String(value as string);
      return (
        <div className="flex flex-col gap-2">
          {before}
          <label htmlFor={name} className="text-ink block font-medium">
            {question.prompt}
          </label>
          {question.type === 'free' ? (
            <textarea
              id={name}
              rows={6}
              maxLength={5000}
              className="border-border-control bg-surface text-ink w-full rounded-[var(--radius-sm)] border p-3"
              value={written}
              disabled={disabled}
              onChange={(event) => onChange(event.currentTarget.value)}
            />
          ) : (
            <Input
              id={name}
              name={name}
              type="text"
              inputMode={question.type === 'number' ? 'decimal' : 'text'}
              autoComplete="off"
              className="max-w-sm"
              value={written}
              disabled={disabled}
              onChange={(event) => onChange(event.currentTarget.value)}
            />
          )}
        </div>
      );
    }
  }
}

/** Whether there is enough of an answer to be looked at. */
export function answered(question: Pick<ShownQuestion, 'type' | 'items'>, value: unknown): boolean {
  if (value === undefined || value === null || value === '') return false;
  if (question.type === 'match' || question.type === 'classify') {
    return (
      Array.isArray(value) &&
      question.items.every((_, at) => (value as unknown[])[at] !== null && at in value)
    );
  }
  return Array.isArray(value) ? value.length > 0 : String(value as string).trim() !== '';
}
