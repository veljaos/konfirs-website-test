import { addDays, calendarDay, type Day } from '@/lib/time/day';

/**
 * The periods of a complaint, from article 63 of the consumer law (SG RS
 * 35/2026): an answer within eight days, a solution within fifteen, both
 * from the day it arrived. The second stops while the buyer thinks about the
 * answer, and the buyer has three days for that; silence means they do not
 * agree.
 */
export const ANSWER_DAYS = 8;
export const SOLUTION_DAYS = 15;
export const REPLY_DAYS = 3;

export interface ComplaintDates {
  receivedAt: string | Date;
  answeredAt?: string | Date | null;
  repliedAt?: string | Date | null;
  /** A term agreed with the buyer, which the law allows once. */
  extendedTo?: string | Date | null;
}

const apart = (from: Day, to: Day): number =>
  Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000);

export function complaintTerms(dates: ComplaintDates): {
  answerBy: Day;
  solveBy: Day;
  /** Until when the buyer may reply, once there is an answer. */
  replyBy: Day | null;
} {
  const received = calendarDay(dates.receivedAt);
  const answerBy = addDays(received, ANSWER_DAYS);
  let solveBy = addDays(received, SOLUTION_DAYS);
  let replyBy: Day | null = null;
  if (dates.answeredAt) {
    const answered = calendarDay(dates.answeredAt);
    replyBy = addDays(answered, REPLY_DAYS);
    const replied = dates.repliedAt ? calendarDay(dates.repliedAt) : replyBy;
    const until = replied < replyBy ? replied : replyBy;
    solveBy = addDays(solveBy, Math.max(0, apart(answered, until)));
  }
  if (dates.extendedTo) solveBy = calendarDay(dates.extendedTo);
  return { answerBy, solveBy, replyBy };
}
