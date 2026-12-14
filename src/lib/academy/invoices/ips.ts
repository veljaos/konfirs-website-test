import { formatRsd, type Para } from './money';

/**
 * The NBS IPS QR payload.
 *
 * It is a single line of `K:V|...` fields, and the amount is the one field
 * people get wrong: it carries the decimal comma and no thousands separator,
 * `RSD28800,00`. A payload without the comma is refused by some banking
 * apps and read as a different amount by others.
 */

/** Above this, the NBS scheme has no QR: it is for instant payments. */
export const IPS_LIMIT_PARA = 300_000_00;

export interface IpsPayment {
  /** The account, with or without its dashes. */
  account: string;
  payeeName: string;
  amountPara: Para;
  /** `221` unless the admin says otherwise. */
  paymentCode: string;
  /** What the payment is for, as it is printed on the statement. */
  purpose: string;
  /** The model 97 reference, control digits and all. */
  reference: string;
}

export function ipsAmount(para: Para): string {
  // `28.800,00` becomes `28800,00`: the comma stays, the dots go.
  return formatRsd(para).replaceAll('.', '');
}

/** Latin, without the diacritics a QR scanner is not required to carry. */
function plain(text: string): string {
  return text
    .replaceAll('č', 'c')
    .replaceAll('ć', 'c')
    .replaceAll('đ', 'dj')
    .replaceAll('š', 's')
    .replaceAll('ž', 'z')
    .replaceAll('Č', 'C')
    .replaceAll('Ć', 'C')
    .replaceAll('Đ', 'Dj')
    .replaceAll('Š', 'S')
    .replaceAll('Ž', 'Z');
}

export function ipsPayload(payment: IpsPayment): string {
  return [
    'K:PR',
    'V:01',
    'C:1',
    `R:${payment.account.replace(/\D/g, '')}`,
    `N:${payment.payeeName}`,
    `I:RSD${ipsAmount(payment.amountPara)}`,
    `SF:${payment.paymentCode}`,
    `S:${plain(payment.purpose)}`,
    `RO:97${payment.reference}`,
  ].join('|');
}

/** Whether this amount may carry a QR at all. */
export function qrAllowed(amountPara: Para): boolean {
  return amountPara > 0 && amountPara <= IPS_LIMIT_PARA;
}
