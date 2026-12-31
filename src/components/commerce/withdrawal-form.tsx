'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Honeypot } from '@/components/forms/honeypot';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { submitWithdrawal } from '@/lib/commerce/withdrawal/actions';
import { emptyWithdrawalState } from '@/lib/commerce/withdrawal/state';

export interface WithdrawableOrder {
  number: string;
  title: string;
}

/**
 * The statement, in one screen. Whoever is signed in picks what they bought;
 * anybody else types the number from the message. Pressing the button is the
 * statement, so its words say so.
 */
export function WithdrawalForm({
  orders,
  chosen,
  defaults,
}: {
  orders: WithdrawableOrder[];
  chosen: string;
  defaults: { name: string; email: string };
}) {
  const t = useTranslations('withdrawal');
  const [state, act, pending] = React.useActionState(submitWithdrawal, emptyWithdrawalState);
  const [startedAt] = React.useState(() => Date.now());
  const error = (field: string) =>
    state.errors?.[field] ? t(`errors.${state.errors[field]}`) : undefined;

  if (state.status === 'success') {
    return (
      <Alert tone="success" role="status" title={t('sent')}>
        <p>{t('sentLead', { at: state.at ?? '' })}</p>
      </Alert>
    );
  }

  return (
    <form
      className="flex max-w-xl flex-col gap-5"
      noValidate
      onSubmit={(event) => {
        // Not `action=`: React would empty the form when a field is wrong.
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        React.startTransition(() => {
          act(data);
        });
      }}
    >
      <Honeypot startedAt={startedAt} />
      {state.status === 'error' && state.message ? (
        <Alert tone="danger" role="alert">
          <p>{t(`errors.${state.message}`)}</p>
        </Alert>
      ) : null}
      {orders.length ? (
        <Field id="withdrawal-number" label={t('which')} error={error('number')}>
          {(control) => (
            <Select {...control} name="number" defaultValue={chosen || orders[0]?.number}>
              {orders.map((order) => (
                <option key={order.number} value={order.number}>
                  {`${order.title}, ${order.number}`}
                </option>
              ))}
            </Select>
          )}
        </Field>
      ) : (
        <Field
          id="withdrawal-number"
          label={t('number')}
          hint={t('numberHint')}
          error={error('number')}
          required
        >
          {(control) => (
            <Input {...control} name="number" defaultValue={chosen} autoComplete="off" />
          )}
        </Field>
      )}
      <Field id="withdrawal-name" label={t('name')} error={error('name')} required>
        {(control) => (
          <Input {...control} name="name" defaultValue={defaults.name} autoComplete="name" />
        )}
      </Field>
      <Field
        id="withdrawal-email"
        label={t('email')}
        hint={t('emailHint')}
        error={error('email')}
        required
      >
        {(control) => (
          <Input
            {...control}
            name="email"
            type="email"
            defaultValue={defaults.email}
            autoComplete="email"
          />
        )}
      </Field>
      <Field id="withdrawal-address" label={t('address')} optionalLabel={t('optional')}>
        {(control) => <Input {...control} name="address" autoComplete="street-address" />}
      </Field>
      <Field
        id="withdrawal-reason"
        label={t('reason')}
        hint={t('reasonHint')}
        optionalLabel={t('optional')}
      >
        {(control) => <Input {...control} name="reason" autoComplete="off" />}
      </Field>
      <div>
        <Button type="submit" disabled={pending}>
          {t(pending ? 'sending' : 'send')}
        </Button>
      </div>
    </form>
  );
}
