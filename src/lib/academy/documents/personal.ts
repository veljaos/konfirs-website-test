/**
 * A personal number never leaves this system.
 *
 * A Serbian qualified certificate carries the holder's JMBG, thirteen digits,
 * either bare or behind `PNORS-`, in the subject's serial number and often in
 * the common name. The signing worker masks it where it reads it. This is the
 * second belt, on our side of the wire: anything that came from a certificate
 * and is about to be stored, logged, shown in the admin or printed on
 * `/provera` goes through here first.
 *
 * Two belts rather than one because the leak is not recoverable. A number
 * written into a log or into a page once is out.
 */

/** `PNORS-1234567890123` or a bare thirteen digits, and nothing else. */
const PERSONAL_NUMBER = /(?:PNO[A-Z]{2}-)?(?<!\d)\d{13}(?!\d)/g;

export const PERSONAL_NUMBER_MASK = '[LIČNI BROJ]';

export function maskPersonal<T extends string | null | undefined>(value: T): T {
  if (typeof value !== 'string') return value;
  return value.replace(PERSONAL_NUMBER, PERSONAL_NUMBER_MASK) as T;
}

/** Whether a string still holds something that looks like a personal number. */
export function holdsPersonalNumber(value: unknown): boolean {
  return typeof value === 'string' && new RegExp(PERSONAL_NUMBER.source).test(value);
}
