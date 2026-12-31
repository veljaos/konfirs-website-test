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
  label: 'Naplata i predračun',
  admin: { group: 'Prodaja' },
  access: { read: editorOrAdmin, update: adminOnly },
  fields: [
    {
      type: 'collapsible',
      label: 'Firma, kako se štampa',
      fields: [
        { name: 'companyName', type: 'text', defaultValue: 'Konfirs d.o.o. Beograd' },
        { name: 'address', type: 'text', admin: { description: 'Ulica i broj.' } },
        { name: 'city', type: 'text' },
        {
          type: 'row',
          fields: [
            { name: 'pib', type: 'text', label: 'PIB', admin: { width: '50%' } },
            { name: 'mb', type: 'text', label: 'Matični broj', admin: { width: '50%' } },
          ],
        },
        {
          name: 'activityCode',
          label: 'Šifra delatnosti',
          type: 'text',
          admin: {
            description: 'Onako kako stoji u APR-u, na primer 6920. Stoji na strani O nama.',
          },
        },
        {
          name: 'activityName',
          label: 'Naziv delatnosti',
          type: 'text',
          localized: true,
          admin: { description: 'Uz šifru, na strani O nama.' },
        },
        {
          name: 'vatRegistered',
          type: 'checkbox',
          defaultValue: false,
          label: 'U sistemu PDV-a',
          admin: {
            description:
              'Nije štiklirano, predračun kaže da je iznos bez PDV-a i zašto. Štiklirano, dodaje red sa PDV-om.',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Račun',
      fields: [
        {
          name: 'bankName',
          type: 'text',
          admin: { description: 'Banka, onako kako je čitalac prepoznaje.' },
        },
        {
          name: 'accounts',
          label: 'Bankovni računi',
          type: 'array',
          admin: {
            description:
              'Svi računi firme. Prvi je onaj koji ide na predračun i u IPS QR kod. Na strani O nama stoje svi.',
            components: { RowLabel: '@/payload/components/row-label#CardRow' },
          },
          fields: [
            {
              name: 'bank',
              label: 'Banka',
              type: 'text',
              admin: { description: 'Onako kako je čitalac prepoznaje.' },
            },
            {
              name: 'number',
              label: 'Broj računa',
              type: 'text',
              required: true,
              admin: {
                description:
                  'Ili 840-955845-10 ili osamnaest cifara. IPS QR kodu trebaju osamnaest.',
              },
              validate: (value: unknown) => {
                if (typeof value !== 'string' || value.trim() === '') return true;
                return ipsAccount(value)
                  ? true
                  : 'That is not an account number. Write it as 840-955845-10 or as eighteen digits.';
              },
            },
          ],
        },
        {
          name: 'bankAccount',
          type: 'text',
          admin: {
            description:
              'Stari zapis jednog računa. Popunjen spisak iznad je ono što važi; ovo ostaje dok se baze ne presele.',
            condition: (_d, siblings) =>
              !Array.isArray(siblings?.accounts) || siblings.accounts.length === 0,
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
              'Tri cifre. 221 je promet robe i usluga, krajnja potrošnja, a to pretplata i jeste.',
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
      label: 'Predračun',
      fields: [
        {
          name: 'validDays',
          type: 'number',
          defaultValue: 8,
          min: 1,
          max: 60,
          admin: { description: 'Koliko predračun važi.' },
        },
        {
          name: 'purpose',
          type: 'text',
          defaultValue: 'Pretplata',
          admin: {
            description:
              'Svrha plaćanja u QR kodu. Najviše 35 znakova, a broj predračuna se dodaje na nju.',
          },
        },
        {
          name: 'note',
          type: 'textarea',
          localized: true,
          admin: {
            description:
              'Štampa se ispod iznosa. Recite ovde šta čitalac mora da zna pre nego što plati, njegovim jezikom.',
          },
        },
        {
          name: 'signatory',
          type: 'text',
          admin: { description: 'Ko ga je izdao. Štampa se, ne potpisuje.' },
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
  /** Every account the company holds. The first one is the one that prints. */
  accounts?: { bank?: string | null; number?: string | null }[] | null;
  bankAccount?: string | null;
  /** The activity code from the register, for the transparency section. */
  activityCode?: string | null;
  activityName?: string | null;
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
    purpose: ipsPurpose(billing.purpose ?? 'Pretplata', 'KA-P-2027-000001', true),
    reference: '9716320270001',
  });
  if (missing.length === 0 && !example) {
    problems.push('An IPS QR code cannot be built from these details.');
  } else if (example) {
    problems.push(...ipsProblems(example));
  }

  return problems;
}

/**
 * The account the pro forma prints and the QR code carries.
 *
 * The list is what Veljko edits now; the single field is what a database
 * written before this round holds. One of the two is the answer, and the
 * list wins when it has anything in it.
 */
export function payingAccount(billing: BillingDetails): string {
  const first = billing.accounts?.find((one) => (one.number ?? '').trim() !== '');
  return (first?.number ?? billing.bankAccount ?? '').trim();
}
