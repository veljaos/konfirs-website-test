import type { BasePayload } from 'payload';
import type { BillingDetails } from '@/payload/globals/billing';
import type { Purchase } from '@/lib/commerce/place';
import { fill } from '@/lib/documents/compose';
import { quote } from '@/lib/prices/model';
import { asking, pricesOf } from '@/lib/prices/store';
import { siteOrigin } from '@/lib/site';
import { addDays, calendarDay, today, type Day } from '@/lib/time/day';
import { formatDateTime, formatDay, formatMoney } from '@/lib/i18n/format';
import { gateOf, lastDayToWithdraw, treatmentOf, type Gate, type Treatment } from './rules';
import type { WithdrawalSettings } from './settings';
import type { PurchaseWord } from './words';

type Row = Record<string, unknown>;

/** One thing in a purchase, as it is written on the order. */
export interface BoughtPart {
  title: string;
  weight: number;
  treatment: Treatment;
  /** Empty for a subscription. */
  course: number | null;
}

/**
 * What a purchase consists of, with each training's own price as its weight,
 * so that withdrawing from a package counts every part by what it costs.
 */
export async function partsOfPurchase(payload: BasePayload, what: Purchase): Promise<BoughtPart[]> {
  if (what.kind === 'subscription') {
    return [{ title: what.title, weight: 1, treatment: 'service', course: null }];
  }
  const ids = what.kind === 'bundle' ? what.courses : [what.id];
  return Promise.all(
    ids.map(async (id): Promise<BoughtPart> => {
      const course = (await payload.findByID({
        collection: 'courses',
        id,
        depth: 0,
        overrideAccess: true,
      })) as unknown as Row;
      const price = quote(await pricesOf('courses', id), 1, asking({ client: false }));
      return {
        title: String(course.title ?? ''),
        weight: price.total ?? 1,
        treatment: treatmentOf(course.treatment),
        course: id,
      };
    }),
  );
}

/** The sentence a private buyer ticks: one for each kind of thing bought. */
export function consentFor(
  parts: Pick<BoughtPart, 'treatment' | 'course'>[],
  settings: WithdrawalSettings,
): string {
  const sentences = parts.map((part) =>
    part.course === null
      ? settings.consentSubscription
      : part.treatment === 'content'
        ? settings.consentContent
        : settings.consentService,
  );
  return [...new Set(sentences)].filter(Boolean).join('\n');
}

/** What stands on a new order about the right, or that there is none. */
export function rightFor(input: {
  /** A buyer without a PIB is a private person. */
  privatePerson: boolean;
  parts: BoughtPart[];
  /** The box was ticked, and this is the sentence that stood next to it. */
  consent: boolean;
  settings: WithdrawalSettings;
  notice: string;
  now?: Date;
}): Row {
  if (!input.privatePerson) return { applies: false };
  const now = (input.now ?? new Date()).toISOString();
  const day = today(input.now);
  const sentence = consentFor(input.parts, input.settings);
  // Without the sentence there was nothing to agree to.
  const consent = input.consent && sentence !== '';
  return {
    applies: true,
    consent,
    consentText: consent ? sentence : null,
    consentAt: consent ? now : null,
    noticeText: input.notice || null,
    // No notice in the settings means nobody was told, and the term is longer.
    toldAt: input.notice ? now : null,
    days: input.settings.days,
    months: input.settings.months,
    opensOn: consent ? null : dayAsDate(addDays(day, input.settings.days + 1)),
    parts: input.parts,
  };
}

export const dayAsDate = (day: Day): string => `${day}T00:00:00.000Z`;

/** The right as an order carries it, read back. */
export function rightOf(order: Row) {
  const right = (order.right ?? {}) as Row;
  const placed = typeof order.createdAt === 'string' ? calendarDay(order.createdAt) : today();
  const day = (value: unknown): Day | null =>
    typeof value === 'string' && value ? calendarDay(value) : null;
  const terms = {
    concludedOn: placed,
    toldOn: day(right.toldAt),
    days: Number(right.days) || 14,
    months: Number(right.months) || 12,
  };
  return {
    applies: right.applies === true,
    consent: right.consent === true,
    consentText: typeof right.consentText === 'string' ? right.consentText : '',
    consentAt: typeof right.consentAt === 'string' ? right.consentAt : null,
    contractSentAt: typeof right.contractSentAt === 'string' ? right.contractSentAt : null,
    opensOn: day(right.opensOn),
    parts: Array.isArray(right.parts) ? (right.parts as BoughtPart[]) : [],
    terms,
    lastDay: lastDayToWithdraw(terms),
  };
}

/** Every word a text about this purchase may use, filled in. */
export function wordsFor(input: {
  billing: BillingDetails;
  sellerEmail: string;
  settings: Pick<WithdrawalSettings, 'days' | 'returnDays'>;
  order?: Row;
  buyerEmail?: string;
}): Record<PurchaseWord, string> {
  const { billing, order } = input;
  const buyer = (order?.buyer ?? {}) as Record<string, string | null | undefined>;
  const right = order ? rightOf(order) : null;
  const line = (order?.line ?? {}) as { title?: string | null };
  return {
    prodavac: billing.companyName ?? '',
    prodavac_adresa: [billing.address, billing.city].filter(Boolean).join(', '),
    prodavac_pib: billing.pib ?? '',
    prodavac_mb: billing.mb ?? '',
    prodavac_imejl: input.sellerEmail,
    kupac: buyer.name ?? '',
    kupac_adresa: [buyer.address, buyer.city].filter(Boolean).join(', '),
    kupac_imejl: input.buyerEmail ?? '',
    broj: String(order?.proformaNumber ?? ''),
    sta: line.title ?? '',
    iznos: order ? formatMoney(Number(order.amount ?? 0)) : '',
    datum: right ? formatDay(right.terms.concludedOn) : '',
    saglasnost: right?.consentText ?? '',
    saglasnost_vreme: right?.consentAt ? formatDateTime(right.consentAt) : '',
    otvara_se: right?.opensOn ? formatDay(right.opensOn) : '',
    dana: String(right?.terms.days ?? input.settings.days),
    poslednji_dan: right ? formatDay(right.lastDay) : '',
    povracaj: String(input.settings.returnDays),
    strana: `${siteOrigin('akademija').replace(/^https?:\/\//, '')}/odustanak`,
  };
}

export const fillText = (text: string, words: Record<PurchaseWord, string>): string =>
  fill(text, words);

/** Whether a paid order may open, and what it waits for. */
export const gateOfOrder = (order: Row, now: Day = today()): Gate => gateOf(rightOf(order), now);
