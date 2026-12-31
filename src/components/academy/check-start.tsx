'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { beginCheck } from '@/lib/academy/exam/actions';
import { emptyAcademyState } from '@/lib/academy/state';

/** The one button that starts a check nobody is graded on. */
export function CheckStart({
  courseId,
  use,
  moduleId = null,
  again = false,
}: {
  courseId: number;
  use: 'diagnostic' | 'module';
  moduleId?: number | null;
  again?: boolean;
}) {
  const t = useTranslations('academy');
  const [state, action, pending] = useActionState(beginCheck, emptyAcademyState);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="course" value={courseId} />
      <input type="hidden" name="use" value={use} />
      {moduleId ? <input type="hidden" name="module" value={moduleId} /> : null}
      {state.status === 'error' && state.message ? (
        <Alert tone="warning" role="alert">
          <p>{t(state.message)}</p>
        </Alert>
      ) : null}
      <Button type="submit" size="hero" disabled={pending} className="self-start">
        {again ? t('moduleAgain') : t('checkBegin')}
      </Button>
    </form>
  );
}
