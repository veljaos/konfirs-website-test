/**
 * The NBS IPS QR code: the string a Serbian banking application reads to fill
 * in a payment order.
 *
 * Everything here follows Annex 1 of the National Bank of Serbia's decision on
 * instant credit transfers, and the bank's own validation recommendations.
 * Both are public documents; the two rules worth repeating, because they are
 * the ones that break a code in a real application, are that fields are
 * `TAG:content` joined by a pipe which may never appear inside a field, and
 * that the amount's decimal separator is a comma.
 *
 * The English translation of the decision says "decimal point", but the
 * example printed in the same document is `I:RSD3702,65` and the bank's
 * validation note gives `|I:RSD1025,12|`. The comma is what the banks read.
 *
 * Nothing here invents an account, a name or an amount. A code is built from
 * what the billing settings hold, and `ipsProblems` refuses to pretend a code
 * is usable when they are empty.
 */

/** The tags this project writes, in the order the decision lists them. */
export interface IpsOrder {
  /** Payee's account: 18 digits, or the dashed form a bank statement prints. */
  account: string;
  /** Payee's name, and optionally its address, at most three lines of 70. */
  payee: string;
  /** Dinars. 1025.5 becomes `RSD1025,50`. */
  amount: number;
  /** Payer's name and address, at most three lines of 70. Optional. */
  payer?: string;
  /** Payment code: three digits. 221 is goods and services, final use. */
  paymentCode?: string;
  /** Purpose, at most 35 characters on one line. */
  purpose?: string;
  /** Model and reference: two digits of model, then the reference. */
  reference?: string;
}

export const IPS_DEFAULT_PAYMENT_CODE = '221';

/** The largest code the decision allows: version 13 at correction level M. */
export const IPS_MAX_BYTES = 331;

/**
 * An account as 18 digits.
 *
 * A Serbian account is written `840-955845-10`: three digits of bank, up to
 * thirteen of account, two of control. The code wants all eighteen with the
 * middle part padded, which is what the bank's own examples show:
 * `840-955845-10` is `840000000095584510`.
 */
export function ipsAccount(input: string): string | null {
  const trimmed = input.trim();
  const dashed = /^(\d{3})-(\d{1,13})-(\d{2})$/.exec(trimmed);
  if (dashed) {
    const [, bank, middle, control] = dashed as unknown as [string, string, string, string];
    return `${bank}${middle.padStart(13, '0')}${control}`;
  }
  const digits = trimmed.replace(/[\s-]/g, '');
  return /^\d{18}$/.test(digits) ? digits : null;
}

/** `RSD3702,65`. Two decimals, comma, no space, no thousands separator. */
export function ipsAmount(dinars: number): string | null {
  if (!Number.isFinite(dinars) || dinars < 0 || dinars > 999_999_999_999.99) return null;
  const cents = Math.round(dinars * 100);
  const whole = Math.floor(cents / 100);
  const fraction = cents % 100;
  return `RSD${whole}${fraction === 0 ? '' : `,${String(fraction).padStart(2, '0')}`}`;
}

/**
 * The two control digits of a reference under model 97 (ISO 7064 MOD 97-10).
 *
 * The decision's own example is `RO:97163220000111111111000`: model 97,
 * control 16, reference 3220000111111111000.
 */
export function model97(reference: string): string | null {
  const digits = reference.replace(/[\s-]/g, '');
  if (!/^\d{1,20}$/.test(digits)) return null;
  const control = 98n - ((BigInt(digits) * 100n) % 97n);
  return String(control).padStart(2, '0');
}

/** A reference under model 97, control digits and all: `9716322…`. */
export function reference97(reference: string): string | null {
  const control = model97(reference);
  if (!control) return null;
  return `97${control}${reference.replace(/[\s-]/g, '')}`;
}

/** A reference under no model at all, which the decision writes as `00`. */
export function reference00(reference: string): string {
  return `00${reference.replace(/[\s|]/g, '')}`;
}

/**
 * The purpose field, `S`, for a document that has a number.
 *
 * The decision gives `S` 35 characters on one line, and a sentence plus a
 * document number is often longer than that. When both fit, both are written.
 * When they do not, what is dropped depends on whether the number is written
 * elsewhere in the same code: under `RO` it already is, so the words are kept
 * and the number goes; with no reference the number is the only thing that
 * lets a payment be recognised, so the number is kept and the words go.
 *
 * Trimming to 35 at the end is a last resort for a purpose that is long all
 * by itself. It is not silent: `ipsProblems` would have flagged the untrimmed
 * value, and the settings screen says so before an invoice is issued.
 */
export function ipsPurpose(
  text: string,
  documentNumber: string,
  numberIsInReference: boolean,
): string {
  const words = text.trim();
  const number = documentNumber.trim();
  const both = `${words} ${number}`.trim();
  if (both.length <= 35) return both;
  return (numberIsInReference ? words : number).slice(0, 35);
}

const TAGS = ['K', 'V', 'C', 'R', 'N', 'I', 'P', 'SF', 'S', 'RO'] as const;

/**
 * The code's string, or null when what it would need is missing.
 *
 * Null is the honest answer when the billing settings have no account in them:
 * a code built from nothing is a code that takes somebody's money somewhere
 * else.
 */
export function ipsPayload(order: IpsOrder): string | null {
  const account = ipsAccount(order.account);
  const amount = ipsAmount(order.amount);
  const payee = order.payee.trim();
  if (!account || !amount || !payee) return null;

  const fields: Partial<Record<(typeof TAGS)[number], string>> = {
    K: 'PR',
    V: '01',
    C: '1',
    R: account,
    N: payee,
    I: amount,
    SF: order.paymentCode ?? IPS_DEFAULT_PAYMENT_CODE,
  };
  if (order.payer?.trim()) fields.P = order.payer.trim();
  if (order.purpose?.trim()) fields.S = order.purpose.trim();
  if (order.reference?.trim()) fields.RO = order.reference.trim();

  const payload = TAGS.filter((tag) => fields[tag] !== undefined)
    .map((tag) => `${tag}:${fields[tag] as string}`)
    .join('|');

  return ipsProblems(payload).length === 0 ? payload : null;
}

/**
 * What is wrong with a code, in English, for a log or an admin screen.
 *
 * An empty list means every rule in the decision that can be checked without
 * a bank was met. It is not a promise that a bank will accept it: that is
 * what scanning one with a real application proves.
 */
export function ipsProblems(payload: string): string[] {
  const problems: string[] = [];
  const seen = new Map<string, string>();

  if (payload.endsWith('|')) problems.push('the string ends with the delimiter');

  for (const field of payload.split('|')) {
    const colon = field.indexOf(':');
    if (colon < 1) {
      problems.push(`"${field}" is not a tag and a value`);
      continue;
    }
    seen.set(field.slice(0, colon), field.slice(colon + 1));
  }

  const value = (tag: string) => seen.get(tag);
  const lines = (tag: string) => (value(tag) ?? '').split(/\r\n|\r|\n/);

  if (value('K') !== 'PR') problems.push('K must be PR on a printed invoice');
  if (value('V') !== '01') problems.push('V must be 01');
  if (value('C') !== '1') problems.push('C must be 1, which means UTF-8');

  const account = value('R');
  if (!account || !/^\d{18}$/.test(account)) problems.push('R must be 18 digits');

  const payee = value('N');
  if (!payee) problems.push('N is mandatory');
  else {
    if (payee.length > 70) problems.push('N is longer than 70 characters');
    if (lines('N').length > 3) problems.push('N has more than three lines');
  }

  const amount = value('I');
  if (!amount) problems.push('I is mandatory');
  else {
    if (!/^RSD\d+(,\d{0,2})?$/.test(amount))
      problems.push('I must be RSD, then digits, then an optional comma and up to two decimals');
    if (amount.length < 5 || amount.length > 18)
      problems.push('I must be between 5 and 18 characters');
  }

  const code = value('SF');
  if (!code) problems.push('SF is mandatory');
  else if (!/^\d{3}$/.test(code)) problems.push('SF must be three digits');

  const purpose = value('S');
  if (purpose !== undefined) {
    if (purpose.length > 35) problems.push('S is longer than 35 characters');
    if (lines('S').length > 1) problems.push('S must be one line');
  }

  const payer = value('P');
  if (payer !== undefined) {
    if (payer.length > 70) problems.push('P is longer than 70 characters');
    if (lines('P').length > 3) problems.push('P has more than three lines');
  }

  const ro = value('RO');
  if (ro !== undefined) {
    if (ro.length > 25) problems.push('RO is longer than 25 characters');
    if (lines('RO').length > 1) problems.push('RO must be one line');
    if (!/^\d{2}/.test(ro)) problems.push('RO must start with two digits of model');
    if (/^97/.test(ro) && ro.includes('-'))
      problems.push('RO under model 97 may not contain a dash');
  }

  const bytes = Buffer.byteLength(payload, 'utf8');
  if (bytes > IPS_MAX_BYTES)
    problems.push(`the code is ${bytes} bytes, and ${IPS_MAX_BYTES} is the most that fits`);

  return problems;
}
