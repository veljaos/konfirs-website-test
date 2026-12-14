/**
 * Money, in para.
 *
 * Every figure is counted in hundredths of a dinar as an integer, and only
 * ever becomes a string when it is printed. Liro Folio computes nothing: it
 * is handed the printed string, so this is the only place where rounding
 * happens, and it happens once.
 */

/** Hundredths of a dinar. 28.800,00 RSD is 2_880_000. */
export type Para = number;

export const VAT_RATE = 20;

/** `28.800,00`, and with `RSD` after it when a currency is asked for. */
export function formatRsd(para: Para, withCurrency = false): string {
  // U+2212, the minus sign, not a hyphen: it is a number, not a dash.
  const sign = para < 0 ? '−' : '';
  const whole = Math.floor(Math.abs(para) / 100);
  const fraction = Math.abs(para) % 100;
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const text = `${sign}${grouped},${String(fraction).padStart(2, '0')}`;
  return withCurrency ? `${text} RSD` : text;
}

/** The VAT on a net amount. */
export function vatOnNet(net: Para, rate = VAT_RATE): Para {
  return Math.round((net * rate) / 100);
}

/**
 * The VAT inside a gross amount, which is what an advance is: the money
 * arrived with the tax already in it, so the tax is computed out of it.
 */
export function vatFromGross(gross: Para, rate = VAT_RATE): Para {
  return Math.round((gross * rate) / (100 + rate));
}

export function netFromGross(gross: Para, rate = VAT_RATE): Para {
  return gross - vatFromGross(gross, rate);
}

/** Dinars as a person types them on a statement, in para. */
export function toPara(amount: number): Para {
  return Math.round(amount * 100);
}

/** What a number of seats costs, net, before VAT. */
export function lineTotal(unitPrice: Para, quantity: number): Para {
  return unitPrice * quantity;
}
