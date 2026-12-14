'use client';

import { useActionState, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ChoiceChip, ChoiceGroup } from '@/components/ui/choice-chip';
import { Input } from '@/components/ui/input';
import { finishAttempt, keepAnswers } from '@/lib/academy/exam/actions';
import { emptyAcademyState } from '@/lib/academy/state';

/**
 * Sitting a test.
 *
 * The clock on the screen is a courtesy: the deadline that counts was written
 * on the attempt by the server, and the server checks it again on submit. So
 * this counts down from the seconds the page was given and sends the answers
 * when it reaches zero, and a learner whose computer clock is wrong loses
 * nothing and gains nothing.
 *
 * Answers are kept as they are given, so a browser that crashes halfway
 * through loses at most the question being answered.
 */

export interface RunnerQuestion {
  position: number;
  type: 'single' | 'multiple' | 'number' | 'text';
  prompt: string;
  points: number;
  options: string[];
}

type AnswerMap = Record<string, unknown>;

function Countdown({ seconds, label }: { seconds: number; label: string }) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return (
    <p
      className="text-small text-ink-body tabular-nums"
      // A clock that announces every second would never stop talking.
      aria-live="off"
    >
      {label}: {minutes}:{String(rest).padStart(2, '0')}
    </p>
  );
}

export function ExamRunner({
  attemptId,
  testId,
  questions,
  oneAtATime,
  secondsLeft,
  saved,
  resultHref,
}: {
  attemptId: number;
  testId: number;
  questions: RunnerQuestion[];
  oneAtATime: boolean;
  secondsLeft: number | null;
  /** What was already answered, so a resumed attempt looks as it was left. */
  saved: AnswerMap;
  resultHref: string;
}) {
  const t = useTranslations('academy');
  const router = useRouter();
  const [answers, setAnswers] = useState<AnswerMap>(saved);
  const [index, setIndex] = useState(() => {
    if (!oneAtATime) return 0;
    // A resumed one-at-a-time attempt opens at the first unanswered question,
    // because going back is not allowed and the first screen should not be a
    // question already answered.
    const next = questions.findIndex((question) => saved[String(question.position)] === undefined);
    return next < 0 ? questions.length - 1 : next;
  });
  const [left, setLeft] = useState(secondsLeft);
  const [state, action, pending] = useActionState(finishAttempt, emptyAcademyState);
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef(false);

  const serialised = useMemo(() => JSON.stringify(answers), [answers]);

  const put = useCallback((position: number, value: unknown) => {
    setAnswers((current) => ({ ...current, [String(position)]: value }));
  }, []);

  /** Keep what has been answered, without blocking the learner. */
  const keep = useCallback(
    (payload: string) => {
      const data = new FormData();
      data.set('attempt', String(attemptId));
      data.set('answers', payload);
      void keepAnswers(emptyAcademyState, data);
    },
    [attemptId],
  );

  useEffect(() => {
    if (left === null) return;
    const timer = window.setInterval(() => {
      setLeft((current) => (current === null ? null : Math.max(0, current - 1)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [left]);

  // The clock running out sends what there is, once.
  useEffect(() => {
    if (left !== 0 || sentRef.current) return;
    sentRef.current = true;
    formRef.current?.requestSubmit();
  }, [left]);

  // A save every twenty seconds, and on leaving the page.
  useEffect(() => {
    const timer = window.setInterval(() => keep(serialised), 20_000);
    return () => window.clearInterval(timer);
  }, [keep, serialised]);

  useEffect(() => {
    if (state.status !== 'success') return;
    router.replace(resultHref);
  }, [state.status, resultHref, router]);

  const shown = oneAtATime ? questions.slice(index, index + 1) : questions;
  const last = index >= questions.length - 1;

  return (
    <form action={action} ref={formRef} className="flex flex-col gap-8">
      <input type="hidden" name="attempt" value={attemptId} />
      <input type="hidden" name="test" value={testId} />
      <input type="hidden" name="answers" value={serialised} />

      <div className="border-border flex flex-wrap items-center justify-between gap-3 border-b pb-3">
        <p className="text-small text-ink-muted">
          {oneAtATime
            ? t('testQuestionOf', { current: index + 1, total: questions.length })
            : t('testQuestions', { count: questions.length })}
        </p>
        {left !== null ? <Countdown seconds={left} label={t('testTimeLeft')} /> : null}
      </div>

      {oneAtATime ? (
        <Alert tone="info">
          <p>{t('testNoBack')}</p>
        </Alert>
      ) : null}

      {state.status === 'error' && state.message ? (
        <Alert tone="warning" role="alert">
          <p>{t(state.message)}</p>
        </Alert>
      ) : null}

      <ol className="flex flex-col gap-10">
        {shown.map((question) => (
          <li key={question.position} className="measure-wide">
            <QuestionField
              question={question}
              value={answers[String(question.position)]}
              onChange={(value) => put(question.position, value)}
            />
          </li>
        ))}
      </ol>

      <div className="border-border flex flex-wrap gap-3 border-t pt-6">
        {/*
          Two buttons, two keys. Without them React keeps one element and
          only changes its `type`, and the browser then reads the new type
          when it decides what the click it is still handling should do: the
          move to the next question turned into a submit, and a learner's
          test ended at question one.

          `preventDefault` says the same thing a second time, for the same
          reason: this button moves the page on, it never sends anything.
        */}
        {oneAtATime && !last ? (
          <Button
            key="next"
            type="button"
            size="hero"
            onClick={(event) => {
              event.preventDefault();
              keep(serialised);
              setIndex((current) => Math.min(questions.length - 1, current + 1));
            }}
          >
            {t('testNext')}
          </Button>
        ) : (
          <Button key="submit" type="submit" size="hero" disabled={pending}>
            {t('testSubmit')}
          </Button>
        )}
      </div>
    </form>
  );
}

function QuestionField({
  question,
  value,
  onChange,
}: {
  question: RunnerQuestion;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const name = `q${question.position}`;

  if (question.type === 'single' || question.type === 'multiple') {
    const chosen = question.type === 'multiple' ? ((value as number[] | undefined) ?? []) : value;
    return (
      <ChoiceGroup legend={question.prompt}>
        {question.options.map((option, position) => (
          <ChoiceChip
            key={position}
            name={name}
            value={String(position)}
            label={option}
            type={question.type === 'multiple' ? 'checkbox' : 'radio'}
            checked={
              question.type === 'multiple'
                ? (chosen as number[]).includes(position)
                : Number(chosen) === position
            }
            onChange={(event) => {
              if (question.type === 'single') {
                onChange(position);
                return;
              }
              const current = new Set(chosen as number[]);
              if (event.currentTarget.checked) current.add(position);
              else current.delete(position);
              onChange([...current].sort((a, b) => a - b));
            }}
          />
        ))}
      </ChoiceGroup>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-ink block font-medium">
        {question.prompt}
      </label>
      <Input
        id={name}
        name={name}
        type={question.type === 'number' ? 'text' : 'text'}
        inputMode={question.type === 'number' ? 'decimal' : 'text'}
        autoComplete="off"
        className="max-w-sm"
        value={value === undefined || value === null ? '' : String(value)}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
    </div>
  );
}
