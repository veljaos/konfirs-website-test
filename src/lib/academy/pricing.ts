import { COURSE_VAT_RATE } from './model';

/**
 * What a training costs, as one calculation used by the checkout, the pro
 * forma and the e-mail at once.
 *
 * The price on a training is net, for one seat. VAT is added the same way it
 * is everywhere else on the site: only when Konfirs is registered for it, and
 * shown as its own line rather than folded into the figure.
 */
export interface CoursePrice {
  /** Price of one seat, without VAT. */
  unit: number;
  seats: number;
  net: number;
  vat: { rate: number; amount: number } | null;
  total: number;
}

export function coursePrice(options: {
  priceNet: number | null | undefined;
  seats?: number | null;
  vatRegistered: boolean;
}): CoursePrice {
  const unit = Math.max(0, Math.round(Number(options.priceNet ?? 0)));
  const seats = Math.max(1, Math.floor(Number(options.seats ?? 1)));
  const net = unit * seats;
  if (!options.vatRegistered) {
    return { unit, seats, net, vat: null, total: net };
  }
  const amount = Math.round(net * COURSE_VAT_RATE);
  return { unit, seats, net, vat: { rate: COURSE_VAT_RATE, amount }, total: net + amount };
}

/** Whether a training can be ordered at all. A paid training with no price cannot. */
export function orderable(course: { pricing?: string | null; priceNet?: number | null }): boolean {
  if (course.pricing === 'free') return true;
  return typeof course.priceNet === 'number' && course.priceNet > 0;
}
