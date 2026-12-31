'use client';

import * as React from 'react';
import { useActionState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Textarea } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import { emptyAcademyState } from '@/lib/academy/state';
import { acceptPlanPlace, inviteToPlan, removeFromPlan } from '@/lib/commerce/places';

/** One address, or a pasted column of them. */
export function InviteToPlanForm({ subscription, free }: { subscription: number; free: number }) {
  const t = useTranslations('subscription.places');
  const [state, action, pending] = useActionState(inviteToPlan, emptyAcademyState);
  const left = (['duplicates', 'invalid', 'overflow'] as const).filter(
    (key) => state.data?.[key]?.length,
  );
  return (
    <form action={action} noValidate className="flex flex-col gap-3">
      <input type="hidden" name="subscription" value={subscription} />
      <Field
        id="places-emails"
        label={t('emails', { count: free })}
        hint={t('emailsHint')}
        required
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
          <p>{t('invited', { count: state.data?.invited?.length ?? 0 })}</p>
          {left.map((key) => (
            <p key={key} className="text-small mt-2">
              {t(key)}: {state.data?.[key]?.join(', ')}
            </p>
          ))}
        </Alert>
      ) : null}
    </form>
  );
}

/** Takes somebody out. Undone within ten seconds if it was the wrong row. */
export function RemoveFromPlan({ id }: { id: number }) {
  const t = useTranslations('subscription.places');
  const router = useRouter();
  const [gone, setGone] = React.useState(false);
  if (gone) return null;
  const back = () => {
    setGone(false);
  };
  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      onClick={() => {
        setGone(true);
        toast({
          message: t('removed'),
          undo: { label: t('undo'), run: back },
          commit: () => {
            void removeFromPlan(id)
              .then(({ ok }) => {
                if (!ok) throw new Error('not removed');
                router.refresh();
              })
              .catch(() => {
                back();
                toast({ message: t('removeFailed'), tone: 'danger' });
              });
          },
        });
      }}
    >
      {t('remove')}
    </Button>
  );
}

export function AcceptPlanPlace({ token, openHref }: { token: string; openHref: string }) {
  const t = useTranslations('subscription.places');
  const [state, action, pending] = useActionState(acceptPlanPlace, emptyAcademyState);
  if (state.status === 'success') {
    return (
      <div className="flex flex-col gap-4">
        <Alert tone="success" role="status">
          <p>{t('accepted')}</p>
        </Alert>
        <Button asChild size="hero" className="self-start">
          <a href={openHref}>{t('open')}</a>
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
        {t('accept')}
      </Button>
    </form>
  );
}
