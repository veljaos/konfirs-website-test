'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Price, type PriceLabels } from '@/components/prices/price';
import { orderPlan } from '@/lib/commerce/actions';
import type { PriceWords } from '@/lib/prices/words';
import { emptyOrderState, type OrderState } from '@/lib/commerce/state';

export interface PlanChoice {
  slug: string;
  name: string;
  product: string;
  price: PriceWords;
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
  chosen,
  priceLabels,
  defaults,
  proformaHref,
}: {
  plans: PlanChoice[];
  /** The one the reader came for, by slug. */
  chosen: string | null;
  priceLabels: PriceLabels;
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
        {plans.map((plan) => (
          <label
            key={plan.slug}
            className="border-border has-checked:border-accent has-checked:bg-surface-sunken flex items-start gap-3 rounded-[var(--radius-sm)] border p-4"
          >
            <input
              type="radio"
              name="plan"
              value={plan.slug}
              defaultChecked={plan.slug === (chosen ?? plans[0]?.slug)}
              required
              className="mt-1 size-4 accent-[var(--color-accent)]"
            />
            <span className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-6 gap-y-2">
              <span>
                <span className="text-ink-muted block text-sm">{plan.product}</span>
                <span className="font-medium">{plan.name}</span>
              </span>
              <Price price={plan.price} labels={priceLabels} size="sm" as="span" />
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
