'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { acceptSeat } from '@/lib/academy/actions';
import { emptyAcademyState } from '@/lib/academy/state';

/** One button that turns an invitation into an enrolment. */
export function AcceptSeatForm({ token, openHref }: { token: string; openHref: string }) {
  const t = useTranslations('academy');
  const [state, action, pending] = useActionState(acceptSeat, emptyAcademyState);

  if (state.status === 'success') {
    return (
      <div className="flex flex-col gap-4">
        <Alert tone="success" role="status">
          <p>{t('seatTaken')}</p>
        </Alert>
        <Button asChild size="hero" className="self-start">
          <Link href={openHref}>{t('open')}</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      {state.status === 'error' && state.message ? (
        <Alert tone="warning" role="alert">
          <p>{t(state.message)}</p>
        </Alert>
      ) : null}
      <Button type="submit" size="hero" disabled={pending} className="self-start">
        {t('acceptSeat')}
      </Button>
    </form>
  );
}
