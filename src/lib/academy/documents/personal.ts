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

/**
 * `PNORS-1234567890123`, `CA:RS-0101990710123001`, or a bare run of thirteen
 * digits or more.
 *
 * It was exactly thirteen once, which is what a JMBG is. eUprava's own
 * certificates write sixteen digits, the personal number with three more
 * after it, both in the common name and behind `CA:RS-` in the serial, and a
 * pattern that insisted on exactly thirteen matched neither: the number went
 * through whole. Any run of thirteen digits or more is masked, all of it. A
 * longer run that is not a personal number loses nothing by being masked; a
 * longer run that is one must not survive.
 */
const PERSONAL_NUMBER = /(?:(?:PNO[A-Z]{2}|CA:[A-Z]{2})-)?(?<!\d)\d{13,}(?!\d)/g;

export const PERSONAL_NUMBER_MASK = '[LIČNI BROJ]';

export function maskPersonal<T extends string | null | undefined>(value: T): T {
  if (typeof value !== 'string') return value;
  return value.replace(PERSONAL_NUMBER, PERSONAL_NUMBER_MASK) as T;
}

/** Whether a string still holds something that looks like a personal number. */
export function holdsPersonalNumber(value: unknown): boolean {
  return typeof value === 'string' && new RegExp(PERSONAL_NUMBER.source).test(value);
}

/**
 * A holder's name, with anything that is not a name taken out of it.
 *
 * The common name of a Serbian qualified certificate is the holder's name
 * with their personal number appended. Masking it leaves "PETAR PETROVIĆ
 * [LIČNI BROJ]" on a public page, which still tells a reader that the
 * certificate carries one. The signing worker reads the given name and the
 * surname as their own attributes, and this is the belt on our side: the
 * digits go, masked or not, and what is left is the name.
 */
export function personName<T extends string | null | undefined>(value: T): T {
  if (typeof value !== 'string') return value;
  const cleaned = maskPersonal(value)
    .replace(/\s*\[LIČNI BROJ\]\s*/g, ' ')
    .replace(/(?<!\S)\d+(?!\S)/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s,;]+|[\s,;]+$/g, '');
  return (cleaned || null) as T;
}
