import { amountKeys, amountsOn, fillAmounts } from '@/lib/calculators/amounts';
import { resolveEveryPeriod } from '@/lib/calculators/resolve';
import type { Locale } from '@/lib/i18n/locales';
import { today } from '@/lib/time/day';

/**
 * A lesson or a question with the amounts of today written into it.
 *
 * An exam writes its questions down when it starts, so what somebody was
 * asked keeps the amount of that day whatever the table says later.
 */
export async function withAmounts<T>(value: T, locale: Locale): Promise<T> {
  if (!amountKeys(value).length) return value;
  return fillAmounts(value, amountsOn(await resolveEveryPeriod(locale), today(), locale));
}
