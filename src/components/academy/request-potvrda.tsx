'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { requestPotvrda } from '@/lib/academy/actions';
import { emptyAcademyState } from '@/lib/academy/state';

/**
 * "Zatražite potvrdu": one button, on a training that is finished.
 *
 * The Sertifikat arrives by itself. A Potvrda is the plain document a bank or
 * an employer asks for, so it is made on request rather than for everybody
 * who might one day need one. It is drawn at once and joins the signing
 * queue, which is what the message after the click says.
 */
export function RequestPotvrda({ enrolment }: { enrolment: string | number }) {
  const t = useTranslations('academy');
  const [state, action, pending] = useActionState(requestPotvrda, emptyAcademyState);

  if (state.status === 'success' && state.message) {
    return (
      <Alert tone="success" role="status" className="w-full">
        <p>{t(state.message)}</p>
      </Alert>
    );
  }

  return (
    <form action={action} className="flex flex-col items-start gap-2">
      <input type="hidden" name="enrolment" value={String(enrolment)} />
      {state.status === 'error' && state.message ? (
        <Alert tone="warning" role="alert" className="w-full">
          <p>{t(state.message)}</p>
        </Alert>
      ) : null}
      <Button type="submit" variant="secondary" size="sm" disabled={pending}>
        {t('requestPotvrda')}
      </Button>
    </form>
  );
}
