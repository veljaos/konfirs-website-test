import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { rightOf } from '@/lib/commerce/withdrawal/purchase';
import { formatDate, formatDay, formatMoney } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { withdrawalUrl } from '@/lib/i18n/paths';
import { requestContext } from '@/lib/request-context';
import { today } from '@/lib/time/day';

export interface RawWithdrawal {
  order?: unknown;
  state?: string;
  statedAt?: string;
  returnBy?: string | null;
  returnedOn?: string | null;
  amount?: number | null;
}

/** What a private buyer may still do about it, or what became of it. */
export async function RightLine({
  order,
  withdrawn,
  locale,
}: {
  order: { status?: string; proformaNumber?: string };
  withdrawn?: RawWithdrawal;
  locale: Locale;
}) {
  const t = await getTranslations('withdrawal');
  const right = rightOf(order as Record<string, unknown>);
  if (withdrawn) {
    const amount = formatMoney(Number(withdrawn.amount ?? 0), locale);
    return (
      <p className="text-ink-body -mt-2 mb-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <span>{t('receivedOn', { date: formatDate(String(withdrawn.statedAt), locale) })}</span>
        <span>
          {withdrawn.state === 'returned'
            ? t('returned', { amount, date: formatDate(String(withdrawn.returnedOn), locale) })
            : withdrawn.state === 'open'
              ? t('returnBy', { amount, date: formatDate(String(withdrawn.returnBy), locale) })
              : order.status === 'paid'
                ? t('nothingBack')
                : null}
        </span>
      </p>
    );
  }
  if (!right.applies || order.status === 'cancelled') return null;
  const { site } = await requestContext();
  const inTime = today() <= right.lastDay;
  const link = 'text-accent-text underline underline-offset-4';
  return (
    <p className="text-ink-body -mt-2 mb-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {right.contractSentAt ? (
        <a href={`/api/ugovor/${String(order.proformaNumber)}`} className={link}>
          {t('contractDownload')}
        </a>
      ) : (
        <span>{t('contractWaiting')}</span>
      )}
      {right.opensOn && today() < right.opensOn ? (
        <span>{t('opensOn', { date: formatDay(right.opensOn, locale) })}</span>
      ) : null}
      {inTime ? (
        <>
          <span>{t('until', { date: formatDay(right.lastDay, locale) })}</span>
          <Link href={withdrawalUrl(site, locale, String(order.proformaNumber))} className={link}>
            {t('withdraw')}
          </Link>
        </>
      ) : null}
    </p>
  );
}
