'use client';

import * as React from 'react';
import { useActionState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ChoiceGroup, ChoiceChip } from '@/components/ui/choice-chip';
import { orderTraining } from '@/lib/academy/actions';
import { emptyAcademyState } from '@/lib/academy/state';

/**
 * Buying a training: how many seats, and who the pro forma is made out to.
 *
 * The card option is not drawn while no payment provider is configured, the
 * same rule the Liro demo follows: a button that cannot work is worse than no
 * button. Until a provider is live, everybody pays by transfer, which is what
 * the one visible method says.
 */
export function CheckoutForm({
  slug,
  cardAvailable,
  defaults,
  proformaHref,
}: {
  slug: string;
  cardAvailable: boolean;
  defaults: { name: string; pib: string | null };
  /**
   * Where the pro forma lives, with `{number}` standing in for its number.
   * A string rather than a function, because a function cannot be handed
   * from the page, which is a server component, to this one.
   */
  proformaHref: string;
}) {
  const t = useTranslations('academy');
  const [state, action, pending] = useActionState(orderTraining, emptyAcademyState);
  const [seats, setSeats] = React.useState(1);
  const [method, setMethod] = React.useState<'transfer' | 'card'>('transfer');

  if (state.status === 'success' && state.number) {
    return (
      <div className="flex flex-col gap-4">
        <Alert tone="success" role="status" title={t(state.message ?? 'orderPlaced')}>
          <p>{t('orderWaiting')}</p>
        </Alert>
        <Button asChild size="hero" className="self-start">
          <Link href={proformaHref.replace('{number}', state.number)}>{t('openProforma')}</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-6">
      <input type="hidden" name="slug" value={slug} />

      <Field id="checkout-seats" label={t('seats')} hint={t('seatsHint')} required>
        {(props) => (
          <Input
            {...props}
            name="seats"
            type="number"
            min={1}
            max={500}
            value={seats}
            onChange={(event) => setSeats(Math.max(1, Number(event.target.value) || 1))}
            className="max-w-28"
          />
        )}
      </Field>

      {cardAvailable ? (
        <ChoiceGroup legend={t('price')}>
          <ChoiceChip
            name="method"
            value="transfer"
            label={t('payByTransfer')}
            checked={method === 'transfer'}
            onChange={() => setMethod('transfer')}
          />
          <ChoiceChip
            name="method"
            value="card"
            label={t('payByCard')}
            checked={method === 'card'}
            onChange={() => setMethod('card')}
          />
        </ChoiceGroup>
      ) : (
        <p className="text-small text-ink-body">{t('cardLater')}</p>
      )}

      <fieldset className="flex min-w-0 flex-col gap-4 border-0 p-0">
        <legend className="text-small text-ink mb-2 font-medium">{t('buyerCompany')}</legend>

        <Field
          id="checkout-pib"
          label={t('buyerPib')}
          hint={t('lookupHint')}
          error={state.errors?.buyerPib}
        >
          {(props) => (
            <Input
              {...props}
              name="buyerPib"
              inputMode="numeric"
              defaultValue={defaults.pib ?? ''}
              className="max-w-40"
            />
          )}
        </Field>

        <Field id="checkout-name" label={t('buyerName')} required error={state.errors?.buyerName}>
          {(props) => <Input {...props} name="buyerName" defaultValue={defaults.name} />}
        </Field>

        <Field id="checkout-address" label={t('buyerAddress')} error={state.errors?.buyerAddress}>
          {(props) => <Input {...props} name="buyerAddress" />}
        </Field>

        <Field id="checkout-city" label={t('buyerCity')} error={state.errors?.buyerCity}>
          {(props) => <Input {...props} name="buyerCity" />}
        </Field>

        <Field id="checkout-mb" label={t('buyerMb')} error={state.errors?.buyerMb}>
          {(props) => <Input {...props} name="buyerMb" inputMode="numeric" className="max-w-40" />}
        </Field>
      </fieldset>

      {state.status === 'error' && state.message ? (
        <Alert tone="warning" role="alert">
          <p>{t(state.message)}</p>
        </Alert>
      ) : null}

      <Button type="submit" size="hero" disabled={pending} className="self-start">
        {t('buy')}
      </Button>
    </form>
  );
}
