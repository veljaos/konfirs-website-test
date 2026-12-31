'use client';

import * as React from 'react';
import { Check, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { answered, QuestionField } from '@/components/academy/question-field';
import type { ShownQuestion } from '@/lib/academy/exam/attempt';
import type { Feedback } from '@/lib/academy/exam/feedback';

/** Ask the server about one answer given in a lesson. */
export async function askAbout<T>(body: Record<string, unknown>): Promise<T | null> {
  try {
    const response = await fetch('/api/akademija/vezba', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}

/** What there is to say about an answer: the choices, then the reasoning. */
export function FeedbackText({ feedback }: { feedback: Feedback }) {
  const t = useTranslations('academy');
  return (
    <div className="flex flex-col gap-3">
      {feedback.notes.length ? (
        <ul className="flex flex-col gap-2">
          {feedback.notes.map((note) => (
            <li
              key={note.text}
              className={`rounded-[var(--radius-sm)] border p-3 ${
                note.correct ? 'border-success bg-success-soft' : 'border-danger bg-danger-soft'
              }`}
            >
              <span className="flex items-start gap-2 font-medium">
                {note.correct ? (
                  <Check aria-hidden className="text-success mt-1 size-4 shrink-0" />
                ) : (
                  <X aria-hidden className="text-danger mt-1 size-4 shrink-0" />
                )}
                <span>
                  <span className="sr-only">
                    {note.correct ? t('answerIsRight') : t('answerIsWrong')}:{' '}
                  </span>
                  {note.text}
                </span>
              </span>
              {note.feedback ? (
                <span className="text-small text-ink-body mt-1 block">{note.feedback}</span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : feedback.right && !feedback.correct ? (
        <p>
          <span className="font-medium">{t('testCorrectAnswer')}:</span> {feedback.right}
        </p>
      ) : null}
      {feedback.explanation ? <p className="whitespace-pre-line">{feedback.explanation}</p> : null}
    </div>
  );
}

/**
 * A question inside a lesson, to think about.
 *
 * Nothing is graded and nothing is recorded: this is not the test. The
 * explanation comes from the server once an answer has been given, so the
 * page holds no right answer for somebody to look up instead of thinking.
 *
 * The result is announced in a live region, so a reader using a screen reader
 * hears whether they were right without having to go looking for it.
 */
export function LessonCheck({
  lessonId,
  blockId,
  questionId = null,
  question,
  framed = true,
}: {
  lessonId: string;
  blockId: string;
  questionId?: number | null;
  question: ShownQuestion;
  framed?: boolean;
}) {
  const t = useTranslations('academy');
  const [value, setValue] = React.useState<unknown>(undefined);
  const [feedback, setFeedback] = React.useState<Feedback | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  const check = async () => {
    setBusy(true);
    setFailed(false);
    const answer = await askAbout<Feedback>({
      lesson: Number(lessonId),
      block: blockId,
      ...(questionId ? { question: questionId } : {}),
      answer: value,
    });
    setBusy(false);
    if (answer) setFeedback(answer);
    else setFailed(true);
  };

  const free = question.type === 'free';
  return (
    <div className={framed ? 'border-border bg-surface my-6 rounded-lg border p-5' : undefined}>
      <QuestionField
        question={question}
        value={value}
        onChange={setValue}
        disabled={feedback !== null}
      />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {feedback ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setFeedback(null);
              setValue(undefined);
            }}
          >
            {t('checkAgain')}
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            disabled={busy || !answered(question, value)}
            onClick={() => void check()}
          >
            {free ? t('checkCompare') : t('checkCheck')}
          </Button>
        )}
      </div>
      <div role="status" aria-live="polite" className="mt-3">
        {failed ? <p>{t('checkFailed')}</p> : null}
        {feedback ? (
          <>
            {free ? (
              <p className="font-medium">{t('checkCompareTitle')}</p>
            ) : (
              <p className="mb-3 flex items-center gap-2 font-medium">
                {feedback.correct ? (
                  <Check aria-hidden className="text-success size-4" />
                ) : (
                  <X aria-hidden className="text-danger size-4" />
                )}
                {feedback.correct ? t('checkRight') : t('checkWrong')}
              </p>
            )}
            <FeedbackText feedback={feedback} />
          </>
        ) : null}
      </div>
    </div>
  );
}
