'use client';

import * as React from 'react';
import { useActionState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { Field } from '@/components/ui/field';
import { Textarea } from '@/components/ui/input';
import { inviteToSeats, revokeSeat } from '@/lib/academy/actions';
import { emptyAcademyState } from '@/lib/academy/state';

/**
 * Offer the free seats, one address or a pasted column of them.
 *
 * Somebody with eight people to invite has their addresses in a column in
 * a spreadsheet, and typing them one at a time is the part of this that
 * gets put off. The field takes the lot, separated however they came, and
 * the answer says exactly what happened to each one.
 */
export function InviteSeatForm({
  orderId,
  disabled,
  freeSeats,
}: {
  orderId: number;
  disabled: boolean;
  freeSeats: number;
}) {
  const t = useTranslations('academy');
  const [state, action, pending] = useActionState(inviteToSeats, emptyAcademyState);

  if (disabled) return null;

  return (
    <form action={action} noValidate className="flex flex-col gap-3">
      <input type="hidden" name="order" value={orderId} />
      <Field
        id="seat-emails"
        label={t('inviteEmails', { count: freeSeats })}
        hint={t('inviteEmailsHint')}
        required
        error={state.errors?.emails}
      >
        {(props) => <Textarea {...props} name="emails" rows={3} autoComplete="off" />}
      </Field>
      <div>
        <Button type="submit" disabled={pending} className="w-full sm:w-auto">
          {pending ? t('inviting') : t('invite')}
        </Button>
      </div>

      {state.status === 'error' && state.message ? (
        <Alert tone="warning" role="alert">
          <p>{t(state.message)}</p>
        </Alert>
      ) : null}

      {state.status === 'success' ? (
        <Alert tone="success" role="status">
          <p>{t('seatsInvited', { count: state.data?.invited?.length ?? 0 })}</p>
          {/* Every address that did not get an invitation, and why. */}
          <Left label={t('inviteDuplicates')} list={state.data?.duplicates} />
          <Left label={t('inviteInvalid')} list={state.data?.invalid} />
          <Left label={t('inviteOverflow')} list={state.data?.overflow} />
        </Alert>
      ) : null}
    </form>
  );
}

/** One line naming the addresses that were left out, for one reason. */
function Left({ label, list }: { label: string; list?: string[] }) {
  if (!list?.length) return null;
  return (
    <p className="text-small mt-2">
      {label}: {list.join(', ')}
    </p>
  );
}

/**
 * Take back a seat that was offered and never taken up.
 *
 * The row goes at once and the server is told ten seconds later, so a
 * mis-click costs nothing: nobody has accepted the invitation, no money has
 * moved, and the address can be invited again straight away. A seat that has
 * been accepted is not offered this button at all.
 */
export function RevokeSeatForm({ seatId }: { seatId: number }) {
  const t = useTranslations('academy');
  const router = useRouter();
  const [gone, setGone] = React.useState(false);

  if (gone) return null;

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      onClick={() => {
        setGone(true);
        toast({
          message: t('seatRevoked'),
          undo: {
            label: t('undo'),
            run: () => {
              setGone(false);
            },
          },
          commit: () => {
            const body = new FormData();
            body.set('seat', String(seatId));
            void revokeSeat(emptyAcademyState, body)
              .then((answer) => {
                if (answer.status === 'error') throw new Error(answer.message ?? 'not revoked');
                router.refresh();
              })
              .catch(() => {
                setGone(false);
                toast({ message: t('seatRevokeFailed'), tone: 'danger' });
              });
          },
        });
      }}
    >
      {t('revokeSeat')}
    </Button>
  );
}
