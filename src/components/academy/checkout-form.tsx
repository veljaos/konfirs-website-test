'use client';

import * as React from 'react';
import { useActionState } from 'react';
import Link from 'next/link';
import { Check, Minus, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ChoiceGroup, ChoiceChip } from '@/components/ui/choice-chip';
import { lookupCompany, type CompanyLookup } from '@/lib/apr/actions';
import { orderTraining } from '@/lib/academy/actions';
import { emptyAcademyState } from '@/lib/academy/state';

/**
 * Buying a training: who is buying, how many seats, and what it comes to.
 *
 * Two things decide the shape of this form, and both of them are about
 * what a buyer has to think about.
 *
 * A company and a private person need different fields, and asking a
 * person for a PIB is asking them to work out that the question is not for
 * them. So the first thing on the form is which they are, and the fields
 * follow.
 *
 * And the number at the bottom of the button is the one everybody looks
 * for. It is on the button, because a button that says only "Kupite" is a
 * button somebody presses to find out what it costs.
 *
 * The card option is not drawn while no payment provider is configured,
 * the same rule the Liro demo follows: a button that cannot work is worse
 * than no button. There is no sentence apologising for it either; a buyer
 * does not need to know which payment methods Konfirs is still arranging.
 */
export function CheckoutForm({
  slug,
  cardAvailable,
  defaults,
  proformaHref,
  unitNet,
  vatRate,
  format,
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
  /** The net price of one seat, in dinars, so the total can be shown live. */
  unitNet: number;
  /** 20, or 0 where Konfirs is not in the VAT system. */
  /** The VAT rate as a fraction: 0.2, not 20. */
  vatRate: number;
  /** How the amounts are written, made on the server and passed in. */
  format: { money: string };
}) {
  const t = useTranslations('academy');
  const [state, action, pending] = useActionState(orderTraining, emptyAcademyState);
  const [seats, setSeats] = React.useState(1);
  const [method, setMethod] = React.useState<'transfer' | 'card'>('transfer');
  const [buyer, setBuyer] = React.useState<'company' | 'person'>(
    defaults.pib ? 'company' : 'company',
  );
  const [pib, setPib] = React.useState(defaults.pib ?? '');
  const [found, setFound] = React.useState<CompanyLookup | null>(null);
  const [looking, setLooking] = React.useState(false);
  const [editing, setEditing] = React.useState(false);

  const money = React.useMemo(
    () => new Intl.NumberFormat(format.money, { maximumFractionDigits: 2 }),
    [format.money],
  );
  const net = unitNet * seats;
  // `vatRate` is a fraction (0.2), as it is everywhere else in the code, so
  // it multiplies. It used to be divided by a hundred as well, which made
  // the amount on the button a hundredth of the real VAT.
  const vat = Math.round(net * vatRate);
  const total = net + vat;
  const write = (amount: number) => `${money.format(amount)} RSD`;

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

  const company = found?.status === 'found' ? found : null;

  return (
    <form action={action} noValidate className="flex flex-col gap-8">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="seats" value={seats} />

      <fieldset className="border-0 p-0">
        <legend className="text-ink mb-3 font-medium">{t('whoIsBuying')}</legend>
        <ChoiceGroup legend={t('whoIsBuying')} hideLegend>
          <ChoiceChip
            name="buyerKind"
            value="company"
            label={t('buyerKindCompany')}
            checked={buyer === 'company'}
            onChange={() => {
              setBuyer('company');
            }}
          />
          <ChoiceChip
            name="buyerKind"
            value="person"
            label={t('buyerKindPerson')}
            checked={buyer === 'person'}
            onChange={() => {
              setBuyer('person');
              setFound(null);
            }}
          />
        </ChoiceGroup>
        {buyer === 'person' ? (
          <p className="text-ink-body mt-3 text-sm">{t('personPays')}</p>
        ) : null}
      </fieldset>

      {/* A stepper, not a number field: changing one seat to two should not
          open a keyboard, and a 48 px target is one a thumb hits. */}
      <fieldset className="border-0 p-0">
        <legend className="text-ink mb-1 font-medium">{t('seats')}</legend>
        <p className="text-ink-body mb-3 text-sm">{t('seatsHint')}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSeats((count) => Math.max(1, count - 1));
            }}
            disabled={seats <= 1}
            aria-label={t('seatsFewer')}
            className="border-border-control text-ink inline-flex size-12 items-center justify-center rounded-[var(--radius-sm)] border disabled:opacity-40"
          >
            <Minus aria-hidden strokeWidth={2} className="size-4" />
          </button>
          <output
            aria-live="polite"
            className="min-w-14 text-center text-lg font-medium tabular-nums"
          >
            {seats}
          </output>
          <button
            type="button"
            onClick={() => {
              setSeats((count) => Math.min(500, count + 1));
            }}
            disabled={seats >= 500}
            aria-label={t('seatsMore')}
            className="border-border-control text-ink inline-flex size-12 items-center justify-center rounded-[var(--radius-sm)] border disabled:opacity-40"
          >
            <Plus aria-hidden strokeWidth={2} className="size-4" />
          </button>
        </div>
      </fieldset>

      {cardAvailable ? (
        <ChoiceGroup legend={t('payHow')}>
          <ChoiceChip
            name="method"
            value="transfer"
            label={t('payByTransfer')}
            checked={method === 'transfer'}
            onChange={() => {
              setMethod('transfer');
            }}
          />
          <ChoiceChip
            name="method"
            value="card"
            label={t('payByCard')}
            checked={method === 'card'}
            onChange={() => {
              setMethod('card');
            }}
          />
        </ChoiceGroup>
      ) : null}

      <fieldset className="flex min-w-0 flex-col gap-4 border-0 p-0">
        <legend className="text-ink mb-2 font-medium">
          {buyer === 'company' ? t('buyerCompany') : t('buyerPerson')}
        </legend>

        {buyer === 'company' ? (
          <>
            {company && !editing ? (
              // The company as the register has it, in one line, instead of
              // four filled fields a buyer has to read to check.
              <div className="border-success bg-success-soft rounded-[var(--radius)] border p-4">
                <p className="flex items-start gap-2 font-medium">
                  <Check aria-hidden strokeWidth={2} className="mt-1 size-4 shrink-0" />
                  <span>{company.name}</span>
                </p>
                <p className="text-ink-body mt-1 text-sm">{company.summary}</p>
                {/* The two numbers the pro forma will carry, so a buyer
                    checks them here rather than on the document. */}
                <p className="text-ink-body tabular mt-1 text-sm" data-numeric>
                  {[
                    `${t('buyerMb')} ${company.mb}`,
                    pib.replace(/\D+/g, '').length === 9
                      ? `${t('buyerPib')} ${pib.replace(/\D+/g, '')}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <p className="text-ink-muted mt-1 text-sm">{t('fromRegister')}</p>
                <input type="hidden" name="buyerName" value={company.name} />
                <input type="hidden" name="buyerMb" value={company.mb} />
                <input type="hidden" name="buyerPib" value={pib} />
                <button
                  type="button"
                  onClick={() => {
                    setEditing(true);
                  }}
                  className="text-accent-text mt-3 min-h-12 text-sm underline underline-offset-4"
                >
                  {t('editDetails')}
                </button>
              </div>
            ) : (
              <>
                <Field
                  id="checkout-pib"
                  label={t('buyerPib')}
                  hint={t('lookupHint')}
                  error={state.errors?.buyerPib}
                >
                  {(props) => (
                    <div className="flex flex-wrap items-center gap-2">
                      <Input
                        {...props}
                        name="buyerPib"
                        inputMode="numeric"
                        value={pib}
                        onChange={(event) => {
                          setPib(event.currentTarget.value);
                        }}
                        className="max-w-40"
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={looking || pib.trim().length < 8}
                        onClick={() => {
                          setLooking(true);
                          void lookupCompany(pib)
                            .then((answer) => {
                              setFound(answer);
                              if (answer.status === 'found') setEditing(false);
                            })
                            .finally(() => {
                              setLooking(false);
                            });
                        }}
                      >
                        {looking ? t('looking') : t('lookUp')}
                      </Button>
                    </div>
                  )}
                </Field>

                {found && found.status !== 'found' ? (
                  <p className="text-ink-body text-sm" role="status">
                    {t('lookupFailed')}
                  </p>
                ) : null}

                <Field
                  id="checkout-name"
                  label={t('buyerName')}
                  required
                  error={state.errors?.buyerName}
                >
                  {(props) => (
                    <Input
                      {...props}
                      name="buyerName"
                      defaultValue={company?.name ?? defaults.name}
                    />
                  )}
                </Field>

                <Field
                  id="checkout-address"
                  label={t('buyerAddress')}
                  error={state.errors?.buyerAddress}
                >
                  {(props) => <Input {...props} name="buyerAddress" />}
                </Field>

                <Field id="checkout-city" label={t('buyerCity')} error={state.errors?.buyerCity}>
                  {(props) => <Input {...props} name="buyerCity" />}
                </Field>

                <Field id="checkout-mb" label={t('buyerMb')} error={state.errors?.buyerMb}>
                  {(props) => (
                    <Input
                      {...props}
                      name="buyerMb"
                      inputMode="numeric"
                      defaultValue={company?.mb ?? ''}
                      className="max-w-40"
                    />
                  )}
                </Field>
              </>
            )}
          </>
        ) : (
          <>
            {/* A private person: a name and where to send the pro forma. No
                PIB, no matični broj; those questions are not for them. */}
            <Field
              id="checkout-person"
              label={t('buyerFullName')}
              required
              error={state.errors?.buyerName}
            >
              {(props) => (
                <Input
                  {...props}
                  name="buyerName"
                  autoComplete="name"
                  defaultValue={defaults.name}
                />
              )}
            </Field>
            <Field
              id="checkout-address"
              label={t('buyerAddress')}
              error={state.errors?.buyerAddress}
            >
              {(props) => <Input {...props} name="buyerAddress" autoComplete="street-address" />}
            </Field>
            <Field id="checkout-city" label={t('buyerCity')} error={state.errors?.buyerCity}>
              {(props) => <Input {...props} name="buyerCity" autoComplete="address-level2" />}
            </Field>
          </>
        )}
      </fieldset>

      {state.status === 'error' && state.message ? (
        <Alert tone="warning" role="alert">
          <p>{t(state.message)}</p>
        </Alert>
      ) : null}

      {/* The total is repeated here, above the button, because on a phone
          the summary is at the top of a long form and out of sight by now. */}
      <div>
        <p className="mb-3 flex items-baseline justify-between gap-4 lg:hidden">
          <span className="text-ink-body">{t('totalToPay')}</span>
          <span className="text-lg font-semibold tabular-nums whitespace-nowrap">
            {write(total)}
          </span>
        </p>
        <Button type="submit" size="hero" disabled={pending} block className="lg:w-auto">
          {t('placeOrder', { amount: write(total) })}
        </Button>
      </div>
    </form>
  );
}
