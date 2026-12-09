'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { inviteToSeat, revokeSeat } from '@/lib/academy/actions';
import { emptyAcademyState } from '@/lib/academy/state';

/** Offer a free seat to one address. */
export function InviteSeatForm({ orderId, disabled }: { orderId: number; disabled: boolean }) {
  const t = useTranslations('academy');
  const [state, action, pending] = useActionState(inviteToSeat, emptyAcademyState);

  return (
    <form action={action} noValidate className="flex flex-col gap-3">
      <input type="hidden" name="order" value={orderId} />
      <div className="flex flex-wrap items-end gap-3">
        <Field
          id="seat-email"
          label={t('inviteEmail')}
          required
          error={state.errors?.email}
          className="min-w-64 flex-1"
        >
          {(props) => <Input {...props} name="email" type="email" autoComplete="off" />}
        </Field>
        <Button type="submit" disabled={pending || disabled}>
          {t('invite')}
        </Button>
      </div>

      {state.status === 'error' && state.message ? (
        <Alert tone="warning" role="alert">
          <p>{t(state.message)}</p>
        </Alert>
      ) : null}
      {state.status === 'success' ? (
        <Alert tone="success" role="status">
          <p>{t('seatInvited')}</p>
        </Alert>
      ) : null}
      {disabled ? <p className="text-small text-ink-body">{t('noFreeSeat')}</p> : null}
    </form>
  );
}

/** Take back a seat that was offered and never taken up. */
export function RevokeSeatForm({ seatId }: { seatId: number }) {
  const t = useTranslations('academy');
  const [state, action, pending] = useActionState(revokeSeat, emptyAcademyState);

  return (
    <form action={action}>
      <input type="hidden" name="seat" value={seatId} />
      <Button type="submit" variant="secondary" size="sm" disabled={pending}>
        {t('revokeSeat')}
      </Button>
      {state.status === 'error' && state.message ? (
        <p role="alert" className="text-small text-danger mt-1">
          {t(state.message)}
        </p>
      ) : null}
    </form>
  );
}
