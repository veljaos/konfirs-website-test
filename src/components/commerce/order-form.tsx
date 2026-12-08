'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { orderPlan } from '@/lib/commerce/actions';
import { emptyOrderState, type OrderState } from '@/lib/commerce/state';

export interface PlanChoice {
  slug: string;
  name: string;
  priceLabel: string;
}

/**
 * The buyer's details and the plan, in one form.
 *
 * It is a plain form posted to a server action, so it works with JavaScript
 * switched off; what the client adds is the disabled button and the error
 * without a reload. There is no telephone field and no card field: Konfirs is
 * paid by transfer, and the page above says so.
 */
export function OrderForm({
  plans,
  defaults,
  proformaHref,
}: {
  plans: PlanChoice[];
  defaults: { name: string; pib: string };
  /** Where a finished order is read, with `{number}` to replace. */
  proformaHref: string;
}) {
  const t = useTranslations('subscription');
  const [state, submit, pending] = useActionState<OrderState, FormData>(orderPlan, emptyOrderState);

  const error = (field: string): string | undefined => {
    const key = state.errors?.[field];
    return key ? t(`errors.${key}`) : undefined;
  };

  if (state.status === 'success' && state.number) {
    return (
      <div className="flex flex-col gap-4">
        <Alert tone="success">
          {t(state.message === 'orderAlreadyOpen' ? 'alreadyOpen' : 'placed')}
        </Alert>
        <p>
          <a
            href={proformaHref.replace('{number}', state.number)}
            className="text-accent-text underline underline-offset-4"
          >
            {t('openProforma', { number: state.number })}
          </a>
        </p>
      </div>
    );
  }

  return (
    <form action={submit} className="flex flex-col gap-6" noValidate>
      {state.status === 'error' && state.message ? (
        <Alert tone="danger" role="alert">
          {t(`errors.${state.message}`)}
        </Alert>
      ) : null}

      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-medium text-ink">{t('choosePlan')}</legend>
        {plans.map((plan, index) => (
          <label
            key={plan.slug}
            className="flex items-center gap-3 rounded-[var(--radius-sm)] border border-border p-4 has-checked:border-accent has-checked:bg-surface-sunken"
          >
            <input
              type="radio"
              name="plan"
              value={plan.slug}
              defaultChecked={index === 0}
              required
              className="size-4 accent-[var(--color-accent)]"
            />
            <span className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-medium">{plan.name}</span>
              <span className="text-sm text-ink-body">{plan.priceLabel}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <Field id="buyer-name" label={t('buyerName')} required error={error('buyerName')}>
        {(props) => (
          <Input
            {...props}
            name="buyerName"
            defaultValue={defaults.name}
            autoComplete="organization"
          />
        )}
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="buyer-address" label={t('buyerAddress')} required error={error('buyerAddress')}>
          {(props) => <Input {...props} name="buyerAddress" autoComplete="street-address" />}
        </Field>
        <Field id="buyer-city" label={t('buyerCity')} required error={error('buyerCity')}>
          {(props) => <Input {...props} name="buyerCity" autoComplete="address-level2" />}
        </Field>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          id="buyer-pib"
          label={t('buyerPib')}
          hint={t('buyerPibHint')}
          optionalLabel={t('optional')}
          error={error('buyerPib')}
        >
          {(props) => (
            <Input {...props} name="buyerPib" defaultValue={defaults.pib} inputMode="numeric" />
          )}
        </Field>
        <Field
          id="buyer-mb"
          label={t('buyerMb')}
          optionalLabel={t('optional')}
          error={error('buyerMb')}
        >
          {(props) => <Input {...props} name="buyerMb" inputMode="numeric" />}
        </Field>
      </div>

      <div>
        <Button type="submit" disabled={pending}>
          {pending ? t('placing') : t('place')}
        </Button>
      </div>
    </form>
  );
}
