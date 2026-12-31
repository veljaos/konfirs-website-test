'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { QuestionField } from '@/components/academy/question-field';
import type { ShownQuestion } from '@/lib/academy/exam/attempt';
import { answerFollowUp } from '@/lib/academy/follow-up-actions';

export function FollowUpForm({ questions }: { questions: ShownQuestion[] }) {
  const t = useTranslations('academy');
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="flex flex-col gap-8"
      onSubmit={(event) => {
        event.preventDefault();
        start(async () => {
          const said = await answerFollowUp(answers);
          if (said.status === 'error') setError(said.message ?? 'checkTheForm');
          else router.refresh();
        });
      }}
    >
      <ol className="flex flex-col gap-10">
        {questions.map((question) => (
          <li key={question.position}>
            <QuestionField
              question={question}
              value={answers[String(question.position)]}
              onChange={(value) =>
                setAnswers((now) => ({ ...now, [String(question.position)]: value }))
              }
            />
          </li>
        ))}
      </ol>
      {error ? (
        <Alert tone="warning" role="alert">
          <p>{t(error)}</p>
        </Alert>
      ) : null}
      <Button type="submit" size="hero" disabled={pending} className="self-start">
        {t('testSubmit')}
      </Button>
    </form>
  );
}
