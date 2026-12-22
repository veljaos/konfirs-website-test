/**
 * A number as somebody in Serbia types it.
 *
 * 5.900 is five thousand nine hundred and 0,701 is less than one. A cell
 * that Excel already holds as a number arrives as a number and is taken as
 * it is; only typed text goes through here.
 */
export function readNumber(typed: string): number | null {
  const bare = typed.replace(/[\s\u00a0]/g, '');
  if (!/^-?[\d.,]+$/.test(bare)) return null;
  let plain = bare;
  if (bare.includes(',')) {
    if (!/^-?\d{1,3}(\.\d{3})*,\d+$|^-?\d+,\d+$/.test(bare)) return null;
    plain = bare.replace(/\./g, '').replace(',', '.');
  } else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(bare)) {
    plain = bare.replace(/\./g, '');
  }
  const value = Number(plain);
  return plain && Number.isFinite(value) ? value : null;
}

/** The same number, written so that `readNumber` reads the same one back. */
export const writeNumber = (value: number): string => String(value).replace('.', ',');
