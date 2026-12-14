import type { GlobalConfig } from 'payload';
import { logGlobalChanges } from '../hooks/settings-log';
import { adminOnly, editorOrAdmin } from '../access';
import { ipsAccount, ipsProblems, ipsPayload, ipsPurpose } from '../../lib/commerce/ips';

/**
 * What a pro forma invoice has to say, and the account it asks to be paid on.
 *
 * None of this can be invented. The account, the PIB, the matični broj and
 * the VAT standing are facts about a company, and a pro forma with a made-up
 * account on it is an instruction to send money to a stranger. The fields are
 * therefore empty until Veljko fills them in, and a pro forma refuses to
 * carry a payment code until they are: see `src/lib/commerce/proforma.ts`.
 *
 * The validation here is the bank's own, run as the field is saved, so a typo
 * in an account number is caught in the admin rather than on an invoice.
 */
export const Billing: GlobalConfig = {
  slug: 'billing',
  hooks: { afterChange: [logGlobalChanges('billing')] },
  label: 'Billing and the pro forma',
  admin: { group: 'Commerce' },
  access: { read: editorOrAdmin, update: adminOnly },
  fields: [
    {
      type: 'collapsible',
      label: 'The company, as it is printed',
      fields: [
        { name: 'companyName', type: 'text', defaultValue: 'Konfirs d.o.o. Beograd' },
        { name: 'address', type: 'text', admin: { description: 'Street and number.' } },
        { name: 'city', type: 'text' },
        {
          type: 'row',
          fields: [
            { name: 'pib', type: 'text', label: 'PIB', admin: { width: '50%' } },
            { name: 'mb', type: 'text', label: 'Matični broj', admin: { width: '50%' } },
          ],
        },
        {
          name: 'vatRegistered',
          type: 'checkbox',
          defaultValue: false,
          label: 'Registered for VAT',
          admin: {
            description:
              'Unticked, the pro forma says the amount is without VAT and why. Ticked, it adds the VAT line.',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'The account',
      fields: [
        {
          name: 'bankName',
          type: 'text',
          admin: { description: 'The bank, as the reader would recognise it.' },
        },
        {
          name: 'bankAccount',
          type: 'text',
          admin: {
            description:
              'Either 840-955845-10 or the eighteen digits. The IPS QR code needs the eighteen.',
          },
          validate: (value: unknown) => {
            if (typeof value !== 'string' || value.trim() === '') return true;
            return ipsAccount(value)
              ? true
              : 'That is not an account number. Write it as 840-955845-10 or as eighteen digits.';
          },
        },
        {
          name: 'paymentCode',
          type: 'text',
          defaultValue: '221',
          admin: {
            description:
              'Three digits. 221 is trade in goods and services, final use, which is what a subscription is.',
          },
          validate: (value: unknown) =>
            typeof value === 'string' && /^\d{3}$/.test(value)
              ? true
              : 'Three digits, as the National Bank prescribes.',
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'The pro forma',
      fields: [
        {
          name: 'validDays',
          type: 'number',
          defaultValue: 8,
          min: 1,
          max: 60,
          admin: { description: 'How long a pro forma is good for.' },
        },
        {
          name: 'purpose',
          type: 'text',
          defaultValue: 'Pretplata',
          admin: {
            description:
              'What the payment is for, in the QR code. At most 35 characters, and the pro forma number is added to it.',
          },
        },
        {
          name: 'note',
          type: 'textarea',
          localized: true,
          admin: {
            description:
              'Printed under the amount. Say here what a reader has to know before paying, in their own language.',
          },
        },
        {
          name: 'signatory',
          type: 'text',
          admin: { description: 'Who issued it. Printed, not signed.' },
        },
      ],
    },
  ],
};

/** Everything the pro forma and the QR code need, with nothing invented. */
export interface BillingDetails {
  companyName?: string | null;
  address?: string | null;
  city?: string | null;
  pib?: string | null;
  mb?: string | null;
  vatRegistered?: boolean | null;
  bankName?: string | null;
  bankAccount?: string | null;
  paymentCode?: string | null;
  validDays?: number | null;
  purpose?: string | null;
  note?: string | null;
  signatory?: string | null;
}

/**
 * Whether these details could produce a payable pro forma, and what is
 * missing when they could not. Written in English: it is read in the admin
 * and in the server log, never by a visitor.
 */
export function billingProblems(billing: BillingDetails): string[] {
  const missing: string[] = [];
  if (!billing.companyName?.trim()) missing.push('the company name');
  if (!billing.bankAccount?.trim()) missing.push('the bank account');
  if (!billing.pib?.trim()) missing.push('the PIB');
  if (!billing.mb?.trim()) missing.push('the matični broj');
  if (!billing.address?.trim() || !billing.city?.trim()) missing.push('the address');

  const problems = missing.length > 0 ? [`Billing is missing ${missing.join(', ')}.`] : [];

  if (billing.bankAccount?.trim() && !ipsAccount(billing.bankAccount)) {
    problems.push('The bank account is not eighteen digits, dashes removed.');
  }

  const example = ipsPayload({
    account: billing.bankAccount ?? '',
    payee: [billing.companyName, billing.city].filter(Boolean).join('\n'),
    amount: 4800,
    paymentCode: billing.paymentCode ?? undefined,
    // The same rule a real pro forma follows, so the check here agrees with
    // what gets printed: a pro forma carries its number under RO as well.
    purpose: ipsPurpose(billing.purpose ?? 'Pretplata', 'PF-2027-0001', true),
    reference: '9716320270001',
  });
  if (missing.length === 0 && !example) {
    problems.push('An IPS QR code cannot be built from these details.');
  } else if (example) {
    problems.push(...ipsProblems(example));
  }

  return problems;
}
