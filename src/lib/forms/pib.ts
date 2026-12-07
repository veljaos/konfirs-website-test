/**
 * The Serbian tax number: nine digits with an ISO 7064 MOD 11,10 control
 * digit.
 *
 * The length is enforced; the control digit is reported but does not stop a
 * submission. A questionnaire that refuses a real company because our
 * arithmetic is off by one is worse than a questionnaire that takes a typo and
 * asks about it, and the control digit is one of the numbers Veljko is to
 * confirm against real tax numbers before it becomes a hard rule.
 */

export interface PibCheck {
  /** Nine digits, nothing else. */
  wellFormed: boolean;
  /** The control digit agrees with the first eight. */
  checksumOk: boolean;
  /** Digits only, with spaces and punctuation taken out. */
  normalised: string;
}

export function normalisePib(input: string): string {
  return input.replace(/\D+/g, '');
}

export function pibControlDigit(firstEight: string): number {
  let k = 10;
  for (let i = 0; i < 8; i += 1) {
    k = (Number(firstEight[i]) + k) % 10;
    if (k === 0) k = 10;
    k = (k * 2) % 11;
  }
  return (11 - k) % 10;
}

export function checkPib(input: string | null | undefined): PibCheck {
  const normalised = normalisePib(input ?? '');
  const wellFormed = /^\d{9}$/.test(normalised);
  if (!wellFormed) return { wellFormed: false, checksumOk: false, normalised };
  const expected = pibControlDigit(normalised.slice(0, 8));
  return { wellFormed: true, checksumOk: expected === Number(normalised[8]), normalised };
}

export function isWellFormedPib(input: string | null | undefined): boolean {
  return checkPib(input).wellFormed;
}
