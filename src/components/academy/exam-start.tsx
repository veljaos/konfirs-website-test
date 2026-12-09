'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { beginAttempt } from '@/lib/academy/exam/actions';
import { emptyAcademyState } from '@/lib/academy/state';

/**
 * "Počnite test".
 *
 * A plain form, because starting an attempt is a write and a write belongs in
 * a form. The page reloads into the runner, which is also what a learner who
 * presses the back button gets: the attempt is already running, and it
 * resumes rather than starting again.
 */
export function ExamStart({
  testId,
  courseId,
  resumed,
}: {
  testId: number;
  courseId: number | null;
  resumed: boolean;
}) {
  const t = useTranslations('academy');
  const [state, action, pending] = useActionState(beginAttempt, emptyAcademyState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="test" value={testId} />
      {courseId ? <input type="hidden" name="course" value={courseId} /> : null}
      {state.status === 'error' && state.message ? (
        <Alert tone="warning" role="alert">
          <p>{t(state.message)}</p>
        </Alert>
      ) : null}
      <Button type="submit" size="hero" disabled={pending} className="self-start">
        {resumed ? t('testContinue') : t('testStart')}
      </Button>
    </form>
  );
}
