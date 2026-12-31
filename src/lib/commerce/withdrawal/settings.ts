import type { BasePayload, PayloadRequest } from 'payload';
import { isUnread } from '@/lib/blocks/placeholders';
import { readBody, type DocumentBlock } from '@/lib/documents/envelope';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locales';
import { payloadClient } from '@/lib/payload/client';

/** "Kupovina i odustanak", as the admin has it. */
export interface WithdrawalSettings {
  days: number;
  months: number;
  returnDays: number;
  notice: string;
  button: string;
  consentContent: string;
  consentService: string;
  consentSubscription: string;
  withoutConsent: string;
  contract: DocumentBlock[];
  form: DocumentBlock[];
  pageLead: string;
  receipt: string;
  returned: string;
  companyTerms: string;
}

const text = (value: unknown): string => {
  const written = typeof value === 'string' ? value.trim() : '';
  return isUnread(written) ? '' : written;
};

const count = (value: unknown, fallback: number): number =>
  typeof value === 'number' && value > 0 ? value : fallback;

export async function withdrawalSettings(
  locale: Locale = DEFAULT_LOCALE,
  from?: { payload: BasePayload; req?: PayloadRequest },
): Promise<WithdrawalSettings> {
  const payload = from?.payload ?? (await payloadClient());
  const row = (await payload.findGlobal({
    slug: 'withdrawal',
    locale,
    depth: 0,
    overrideAccess: true,
    req: from?.req,
  })) as unknown as Record<string, unknown>;
  return {
    days: count(row.days, 14),
    months: count(row.months, 12),
    returnDays: count(row.returnDays, 14),
    notice: text(row.notice),
    button: text(row.button),
    consentContent: text(row.consentContent),
    consentService: text(row.consentService),
    consentSubscription: text(row.consentSubscription),
    withoutConsent: text(row.withoutConsent),
    contract: readBody(row.contract),
    form: readBody(row.form),
    pageLead: text(row.pageLead),
    receipt: text(row.receipt),
    returned: text(row.returned),
    companyTerms: text(row.companyTerms).replaceAll(
      '{{radnih_dana}}',
      String(typeof row.companyDays === 'number' ? row.companyDays : 5),
    ),
  };
}
