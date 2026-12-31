import { addDays, isDay, type Day } from '@/lib/time/day';

/**
 * Withdrawing from a purchase, as Zakon o zaštiti potrošača (SG RS 35/2026)
 * has it: articles 29, 30, 34 to 36 and 38, points 1 and 13.
 *
 * Only arithmetic lives here. The periods come from the admin and are
 * written on the order the day it is placed, so a change of the setting
 * changes nothing for somebody who has already bought.
 */

/** What the law calls the thing that was bought. The field on a training. */
export const TREATMENTS = ['service', 'content'] as const;
export type Treatment = (typeof TREATMENTS)[number];

/** Anything that is not plainly digital content is a service: the buyer keeps more. */
export const treatmentOf = (value: unknown): Treatment =>
  value === 'content' ? 'content' : 'service';

/** A month later, on the last day of a month that is too short. */
export function addMonths(day: Day, count: number): Day {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number);
  const at = year * 12 + (month - 1) + count;
  const y = Math.floor(at / 12);
  const m = (at % 12) + 1;
  const longest = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${String(y)}-${pad(m)}-${pad(Math.min(date, longest))}`;
}

export interface Terms {
  /** The day the contract was made: the day of the order. */
  concludedOn: Day;
  /** The day the buyer was told about the right, or nothing if never. */
  toldOn: Day | null;
  /** 14, from the law. */
  days: number;
  /** 12, from the law: how much longer when nobody told the buyer. */
  months: number;
}

/** The last day on which a statement may be sent. */
export function lastDayToWithdraw(terms: Terms): Day {
  const ordinary = addDays(terms.concludedOn, terms.days);
  if (terms.toldOn && terms.toldOn <= terms.concludedOn) return ordinary;
  const longest = addMonths(ordinary, terms.months);
  if (!terms.toldOn) return longest;
  // Told late: fourteen days from then, and never less than there was.
  const later = addDays(terms.toldOn, terms.days);
  return later < ordinary ? ordinary : later > longest ? longest : later;
}

/** One thing in the purchase: a training, or the subscription itself. */
export interface Part {
  title: string;
  /** Its share of the price. Any number; only the proportion counts. */
  weight: number;
  treatment: Treatment;
  /** A lesson was opened, or the first live one was held. */
  begun: boolean;
  /** Held or finished lessons, or days of a subscription. */
  done: number;
  total: number;
  unit: 'lessons' | 'days';
}

export type PartReason =
  | 'not-begun'
  /** Begun, and the buyer never asked for it or was never told. */
  | 'no-consent'
  /** Digital content, opened with consent and with the confirmation sent. */
  | 'content-opened'
  /** A service performed in full. */
  | 'performed'
  | 'partly';

export interface PartResult extends Part {
  price: number;
  keep: number;
  back: number;
  reason: PartReason;
}

export interface Refund {
  inTime: boolean;
  lastDay: Day;
  keep: number;
  back: number;
  parts: PartResult[];
}

const para = (amount: number) => Math.round(amount * 100) / 100;

function judge(part: Part, consent: boolean, told: boolean, confirmed: boolean) {
  if (!part.begun) return { share: 0, reason: 'not-begun' as const };
  if (!consent || !told) return { share: 0, reason: 'no-consent' as const };
  if (part.treatment === 'content') {
    // The right is lost only when all three are there; the confirmation is
    // the one Konfirs has to have sent.
    return confirmed
      ? { share: 1, reason: 'content-opened' as const }
      : { share: 0, reason: 'no-consent' as const };
  }
  const total = Math.max(0, part.total);
  if (total === 0 || part.done <= 0) return { share: 0, reason: 'partly' as const };
  if (part.done >= total) return { share: 1, reason: 'performed' as const };
  return { share: part.done / total, reason: 'partly' as const };
}

/**
 * What stays with Konfirs and what goes back.
 *
 * `paid` is what the buyer paid, VAT included. A statement sent after the
 * last day returns nothing by right; the admin may still decide otherwise.
 */
export function refundOf(input: {
  paid: number;
  terms: Terms;
  statedOn: Day;
  consent: boolean;
  /** The confirmation of the consent reached the buyer on a durable medium. */
  confirmed: boolean;
  parts: Part[];
}): Refund {
  const lastDay = lastDayToWithdraw(input.terms);
  const inTime = isDay(input.statedOn) && input.statedOn <= lastDay;
  const told = input.terms.toldOn !== null && input.terms.toldOn <= input.statedOn;
  const weights = input.parts.reduce((sum, part) => sum + Math.max(0, part.weight), 0);

  let given = 0;
  const parts = input.parts.map((part, at): PartResult => {
    // The last one takes what rounding left, so the parts add up to the price.
    const price =
      at === input.parts.length - 1
        ? para(input.paid - given)
        : para(
            weights > 0
              ? (input.paid * Math.max(0, part.weight)) / weights
              : input.paid / input.parts.length,
          );
    given = para(given + price);
    const { share, reason } = judge(part, input.consent, told, input.confirmed);
    const keep = para(price * share);
    return { ...part, price, keep, back: para(price - keep), reason };
  });

  const back = inTime ? para(parts.reduce((sum, part) => sum + part.back, 0)) : 0;
  return { inTime, lastDay, keep: para(input.paid - back), back, parts };
}

/** What stands between a paid order and its trainings. */
export type Gate =
  | { state: 'open' }
  /** The contract with the confirmation has not been handed to the mail yet. */
  | { state: 'contract' }
  /** The buyer did not ask to begin at once: it opens when the term is over. */
  | { state: 'term'; opensOn: Day };

export function gateOf(
  right: {
    applies?: boolean | null;
    consent?: boolean | null;
    contractSentAt?: string | null;
    opensOn: Day | null;
  } | null,
  now: Day,
): Gate {
  if (!right?.applies) return { state: 'open' };
  if (!right.consent && right.opensOn && now < right.opensOn) {
    return { state: 'term', opensOn: right.opensOn };
  }
  return right.contractSentAt ? { state: 'open' } : { state: 'contract' };
}
