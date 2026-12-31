'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ChoiceChip, ChoiceGroup } from '@/components/ui/choice-chip';
import { sendSurvey } from '@/lib/academy/follow-up-actions';
import { emptyAcademyState } from '@/lib/academy/state';

/** Three questions about the training itself. Only the first is needed. */
export function SurveyForm({ courseId = null }: { courseId?: number | null }) {
  const t = useTranslations('academy');
  const [state, action, pending] = useActionState(sendSurvey, emptyAcademyState);
  if (state.status === 'success') {
    return (
      <Alert tone="success" role="status">
        <p>{t('surveyThanks')}</p>
      </Alert>
    );
  }
  const name = courseId ? 'worth' : 'used';
  const area =
    'border-border-control bg-surface text-ink w-full rounded-[var(--radius-sm)] border p-3';
  return (
    <form action={action} className="flex flex-col gap-5">
      {courseId ? <input type="hidden" name="course" value={courseId} /> : null}
      <ChoiceGroup legend={courseId ? t('surveyWorth') : t('surveyUsed')}>
        <ChoiceChip name={name} value="yes" label={t('surveyYes')} />
        <ChoiceChip name={name} value="partly" label={t('surveyPartly')} />
        <ChoiceChip name={name} value="no" label={t('surveyNo')} />
      </ChoiceGroup>
      <label className="flex flex-col gap-2">
        <span>{t('surveyObstacle')}</span>
        <textarea name="obstacle" rows={2} maxLength={2000} className={area} />
      </label>
      {courseId ? null : (
        <label className="flex flex-col gap-2">
          <span>{t('surveyExample')}</span>
          <textarea name="example" rows={2} maxLength={2000} className={area} />
        </label>
      )}
      {state.status === 'error' && state.message ? (
        <Alert tone="warning" role="alert">
          <p>{t(state.message)}</p>
        </Alert>
      ) : null}
      <Button type="submit" size="sm" disabled={pending} className="self-start">
        {t('surveySend')}
      </Button>
    </form>
  );
}
