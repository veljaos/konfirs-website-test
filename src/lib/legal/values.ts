import type { BasePayload, PayloadRequest } from 'payload';
import { LONGEST_RETENTION_DAYS } from '@/lib/academy/proctor/access';
import { TRUST_DAYS } from '@/lib/auth/device';
import { INQUIRY_MONTHS } from '@/lib/leads/retention';
import type { LegalValues } from './text';

/**
 * What a legal text may name in double braces, and where each comes from.
 *
 * The figures are the ones the code really keeps to, so a text cannot
 * promise three months while the job deletes after six. They are written on
 * the version when it is published: what somebody accepted must not change
 * because a setting did. When one does change, "Za uraditi" says the text is
 * no longer true.
 */
export const LEGAL_NAMES: Record<string, string> = {
  firma: 'pravni naziv firme',
  adresa: 'adresa i sedište',
  pib: 'PIB',
  mb: 'matični broj',
  delatnost: 'šifra delatnosti',
  imejl: 'imejl za kupce',
  odustanak_dana: 'rok za odustanak, u danima',
  odustanak_meseci: 'produženje roka ako kupac nije obavešten, u mesecima',
  firma_otkaz_dana: 'do kada firma otkazuje obuku bez troška, u radnim danima',
  povracaj_dana: 'rok za povraćaj novca, u danima',
  upiti_meseci: 'koliko se čuva upit koji nije postao posao, u mesecima',
  snimak_dana: 'koliko se najduže čuva snimak ispita, u danima',
  uredjaj_dana: 'koliko dana se veruje uređaju',
  pretrage_meseci: 'koliko se čuvaju pitanja iz pretrage, u mesecima',
  radnje_meseci: 'koliko se čuva šta je prijavljeni čitalac otvarao, u mesecima',
  poseta_dana: 'koliko dana se pamti oznaka posete',
  dokumenti_dana: 'za koliko dana se broje besplatni dokumenti',
  potpis_dana: 'rok za potpis sertifikata, u radnim danima',
  reklamacije_meseci: 'koliko se čuva evidencija reklamacija, u mesecima',
};

/** What the settings say until somebody changes them. */
export const SEARCH_MONTHS = 12;
export const EVENT_MONTHS = 12;
/** The mark of a visit, which the event log promises to forget. */
export const VISIT_DAYS = 30;
/** How long a complaint is kept, unless the settings say longer. The law's least. */
export const COMPLAINT_MONTHS = 24;

export async function legalValues(
  payload: BasePayload,
  req?: PayloadRequest,
): Promise<LegalValues> {
  const global = async (slug: string): Promise<Record<string, unknown>> =>
    ((await payload
      .findGlobal({ slug: slug as never, locale: 'sr', depth: 0, overrideAccess: true, req })
      .catch(() => null)) ?? {}) as Record<string, unknown>;
  const billing = await global('billing');
  const withdrawal = await global('withdrawal');
  const site = await global('siteSettings');
  const academy = await global('academy');
  const documents = await global('documentSettings');

  const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
  const count = (value: unknown, otherwise: number): string =>
    String(typeof value === 'number' && value > 0 ? value : otherwise);

  const values: LegalValues = {
    firma: text(billing.companyName),
    adresa: [text(billing.address), text(billing.city)].filter(Boolean).join(', '),
    pib: text(billing.pib),
    mb: text(billing.mb),
    delatnost: text(billing.activityCode),
    imejl: text(academy.senderEmail) || 'office@konfirs.com',
    odustanak_dana: count(withdrawal.days, 14),
    odustanak_meseci: count(withdrawal.months, 12),
    firma_otkaz_dana: count(withdrawal.companyDays, 5),
    povracaj_dana: count(withdrawal.returnDays, 14),
    upiti_meseci: count(site.inquiryMonths, INQUIRY_MONTHS),
    snimak_dana: String(
      Math.min(Number(academy.retentionDays) || LONGEST_RETENTION_DAYS, LONGEST_RETENTION_DAYS),
    ),
    uredjaj_dana: String(TRUST_DAYS),
    pretrage_meseci: count(site.searchMonths, SEARCH_MONTHS),
    radnje_meseci: count(site.eventMonths, EVENT_MONTHS),
    poseta_dana: String(VISIT_DAYS),
    dokumenti_dana: count(documents.windowDays, 30),
    potpis_dana: count(academy.signingDays, 3),
    reklamacije_meseci: count(withdrawal.complaintMonths, COMPLAINT_MONTHS),
  };
  // A name with nothing behind it stays a name, and publishing says which.
  return Object.fromEntries(Object.entries(values).filter(([, value]) => value));
}
