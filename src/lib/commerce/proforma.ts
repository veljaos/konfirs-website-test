import { IPS_DEFAULT_PAYMENT_CODE, ipsAccount, ipsPayload, ipsPurpose, reference97 } from './ips';
import type { BillingDetails } from '@/payload/globals/billing';

/**
 * A pro forma invoice, as data.
 *
 * It is built from an order, the plan it is for and the billing settings, and
 * it is rendered by one page. Nothing is computed twice and nothing is
 * invented: when the billing settings have no account in them, `ips` is null
 * and `payable` is false, and the page says so instead of printing a code
 * that would send money nowhere.
 */
export interface ProformaBuyer {
  name: string;
  address?: string | null;
  city?: string | null;
  pib?: string | null;
  mb?: string | null;
  email: string;
}

export interface ProformaInput {
  number: string;
  issuedAt: string;
  validUntil: string;
  amount: number;
  planName: string;
  /**
   * A subscription is per month or per year. A training is bought once, and
   * passes null: the pro forma then prints no period at all.
   */
  period: 'month' | 'year' | null;
  buyer: ProformaBuyer;
  billing: BillingDetails;
  /** Seats on a training. One, or absent, prints no quantity column. */
  quantity?: number | null;
  /** The price of one seat, when there is more than one. */
  unitAmount?: number | null;
  /** Replaces the purpose from the billing settings, for a training. */
  purpose?: string | null;
}

export interface Proforma {
  number: string;
  issuedAt: string;
  validUntil: string;
  payee: {
    name: string;
    address: string | null;
    city: string | null;
    pib: string | null;
    mb: string | null;
    bankName: string | null;
    account: string | null;
    accountDigits: string | null;
  };
  buyer: ProformaBuyer;
  planName: string;
  period: 'month' | 'year' | null;
  quantity: number | null;
  unitAmount: number | null;
  /** Without VAT, which is the only figure when the company is not in VAT. */
  amount: number;
  vat: { rate: number; amount: number } | null;
  total: number;
  reference: string | null;
  purpose: string | null;
  ips: string | null;
  payable: boolean;
  note: string | null;
  signatory: string | null;
}

/**
 * The digits a pro forma number carries, which is the year and the counter:
 * `KA-P-2027-000001` is 2027000001, and the retired `PF-2027-0001` is
 * 20270001. The old shape is still read, because an order placed before the
 * series was unified keeps the reference its buyer was given.
 */
export function proformaReferenceDigits(number: string): string | null {
  const parts = /^(?:KA-P|PF)-(\d{4})-(\d{4,6})$/.exec(number.trim());
  if (!parts) return null;
  return `${parts[1] as string}${parts[2] as string}`;
}

/**
 * The reference a payment carries back, under model 97 so that a bank
 * statement can be matched to a pro forma without reading anybody's mind.
 */
export function proformaReference(number: string): string | null {
  const digits = proformaReferenceDigits(number);
  return digits ? reference97(digits) : null;
}

export function buildProforma(input: ProformaInput): Proforma {
  const { billing } = input;
  const accountDigits = billing.bankAccount ? ipsAccount(billing.bankAccount) : null;
  const reference = proformaReference(input.number);

  const purpose = ipsPurpose(
    input.purpose ?? billing.purpose ?? 'Pretplata',
    input.number,
    reference !== null,
  );

  // The company is outside VAT until it says otherwise, so the amount on the
  // plan is the amount that is paid. When it is inside, the plan's price is
  // still the figure without VAT: that is what `plans.price` means.
  const vat = billing.vatRegistered ? { rate: 20, amount: round(input.amount * 0.2) } : null;
  const total = round(input.amount + (vat?.amount ?? 0));

  const payeeLines = [billing.companyName, billing.city].filter(Boolean).join('\n');

  const ips =
    accountDigits && payeeLines
      ? ipsPayload({
          account: accountDigits,
          payee: payeeLines,
          amount: total,
          paymentCode: billing.paymentCode ?? IPS_DEFAULT_PAYMENT_CODE,
          purpose,
          reference: reference ?? undefined,
        })
      : null;

  return {
    number: input.number,
    issuedAt: input.issuedAt,
    validUntil: input.validUntil,
    payee: {
      name: billing.companyName?.trim() ?? '',
      address: billing.address?.trim() ?? null,
      city: billing.city?.trim() ?? null,
      pib: billing.pib?.trim() ?? null,
      mb: billing.mb?.trim() ?? null,
      bankName: billing.bankName?.trim() ?? null,
      account: billing.bankAccount?.trim() ?? null,
      accountDigits,
    },
    buyer: input.buyer,
    planName: input.planName,
    period: input.period,
    quantity: input.quantity && input.quantity > 1 ? input.quantity : null,
    unitAmount: input.quantity && input.quantity > 1 ? (input.unitAmount ?? null) : null,
    amount: input.amount,
    vat,
    total,
    reference,
    purpose: ips ? purpose : null,
    ips,
    payable: Boolean(ips),
    note: billing.note?.trim() ?? null,
    signatory: billing.signatory?.trim() ?? null,
  };
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
