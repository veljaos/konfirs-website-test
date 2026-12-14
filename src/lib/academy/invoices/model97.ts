/**
 * The payment reference, model 97.
 *
 * ISO 7064 MOD 97-10 as the National Bank has it: the two control digits go
 * in front of the number they protect. A bank refuses a reference whose
 * digits do not check out, which is exactly what makes an incoming payment
 * match a pro forma without anybody reading a name.
 */

/** `2026000001` becomes `162026000001`. */
export function mod97(reference: string): string {
  const digits = reference.replace(/\D/g, '');
  if (!digits) throw new Error('A model 97 reference needs digits.');
  // (digits + "00") mod 97, taken a few characters at a time so that a long
  // reference never overflows.
  let remainder = 0;
  for (const character of `${digits}00`) {
    remainder = (remainder * 10 + Number(character)) % 97;
  }
  const control = 98 - remainder;
  return `${String(control).padStart(2, '0')}${digits}`;
}

/** `KA-P-2026-000001` becomes `2026000001`, which is what is protected. */
export function referenceDigits(invoiceNumber: string): string {
  const parts = invoiceNumber.split('-');
  const year = parts.at(-2) ?? '';
  const counter = parts.at(-1) ?? '';
  return `${year}${counter}`;
}

/** The whole reference for an invoice: `162026000001`. */
export function referenceFor(invoiceNumber: string): string {
  return mod97(referenceDigits(invoiceNumber));
}

/**
 * Does this reference check out? Asked of an incoming payment.
 *
 * A statement writes the model and the reference together, as `97
 * 162026000001`, so a leading model is dropped before the digits are judged.
 */
export function isValidReference(reference: string): boolean {
  const text = reference.trim().replace(/^97[\s-]+/, '');
  const digits = text.replace(/\D/g, '');
  if (digits.length < 3) return false;
  return mod97(digits.slice(2)) === digits;
}
