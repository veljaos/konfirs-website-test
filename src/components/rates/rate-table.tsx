import { getTranslations } from 'next-intl/server';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { formatDate, formatNumber } from '@/lib/i18n/format';
import type { StoredList } from '@/lib/nbs/store';

/**
 * One published list, as a table.
 *
 * Four decimal places, because that is how the bank publishes and an
 * accountant comparing our figure with the bank's own page should see the
 * same digits. An empty buying or selling column is a dash rather than a
 * zero: the official list carries only the middle rate for some currencies.
 */
export async function RateTable({ list }: { list: StoredList }) {
  const t = await getTranslations('rates');

  return (
    <Table caption={t('tableCaption', { date: formatDate(list.date) })} className="min-w-[34rem]">
      <THead>
        <TR>
          <TH>{t('colCurrency')}</TH>
          <TH className="text-end">{t('colUnit')}</TH>
          <TH className="text-end">{t('colBuying')}</TH>
          <TH className="text-end">{t('colMiddle')}</TH>
          <TH className="text-end">{t('colSelling')}</TH>
        </TR>
      </THead>
      <TBody>
        {list.rates.map((rate) => (
          <TR key={rate.currency}>
            <TD className="font-medium">{rate.currency}</TD>
            <TD className="text-end">{rate.unit}</TD>
            <TD className="text-end">{money(rate.buying)}</TD>
            <TD className="text-end font-semibold">{money(rate.middle)}</TD>
            <TD className="text-end">{money(rate.selling)}</TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}

function money(value: string | null): string {
  if (value === null) return '–';
  return formatNumber(Number(value), { decimals: 4 });
}
