import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { RightLine, type RawWithdrawal } from '@/components/commerce/right-line';
import { PageHeading } from '@/components/content/page-heading';
import { Badge } from '@/components/ui/badge';
import { currentViewer } from '@/lib/auth/viewer';
import { formatDate, formatMoney } from '@/lib/i18n/format';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { accountContext } from '../_lib';

export const dynamic = 'force-dynamic';

/**
 * "Plaćanja i računi": one place for everything about money.
 *
 * There used to be two, and which one a person landed on depended on what
 * they had bought: a training's pro forma lived under `/nalog/predracun`
 * and a subscription's under `/nalog/pretplata/predracun`. Somebody with
 * both had their invoices in two places and no page that listed them.
 *
 * So this lists every order, whatever it was for, with what state it is in
 * and what to do next. The subscription keeps its own page, for choosing a
 * plan; this is where the paper is.
 */
export default async function PaymentsPage({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { locale } = await accountContext(params);
  const viewer = await currentViewer();
  if (!viewer) redirect(`${localePath('/nalog/prijava', locale)}?dalje=%2Fnalog%2Fplacanja`);

  const t = await getTranslations('payments');
  const account = await getTranslations('account');
  const payload = await payloadClient();

  const [orders, invoices, withdrawals] = await Promise.all([
    payload.find({
      collection: 'orders',
      where: { user: { equals: viewer.id } },
      sort: '-createdAt',
      limit: 100,
      depth: 1,
      locale,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'invoices',
      where: { user: { equals: viewer.id } },
      sort: '-number',
      limit: 200,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'withdrawals',
      where: { user: { equals: viewer.id } },
      limit: 100,
      depth: 0,
      overrideAccess: true,
    }),
  ]);

  const rows = (orders.docs as unknown as RawOrder[]).map((order) => {
    const mine = (invoices.docs as unknown as RawInvoice[]).filter(
      (one) => refOf(one.order) === String(order.id),
    );
    const withdrawn = (withdrawals.docs as unknown as RawWithdrawal[]).find(
      (one) => refOf(one.order) === String(order.id),
    );
    return { order, invoices: mine, withdrawn };
  });

  const waiting = rows.filter((row) => row.order.status === 'issued');
  const settled = rows.filter((row) => row.order.status !== 'issued');

  const what = (order: RawOrder) =>
    order.line?.title
      ? order.line.title
      : typeof order.course === 'object' && order.course
        ? String((order.course as { title?: unknown }).title ?? '')
        : typeof order.plan === 'object' && order.plan
          ? String((order.plan as { name?: unknown }).name ?? '')
          : t('otherPurchase');

  const row = (entry: (typeof rows)[number]) => {
    const { order } = entry;
    const number = String(order.proformaNumber ?? '');
    return (
      <li key={String(order.id)} className="border-border border-b last:border-0">
        <Link
          href={`${localePath('/nalog/predracun', locale)}/${number}`}
          className="group hover:bg-surface-sunken -mx-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 rounded-[var(--radius-sm)] px-3 py-4 transition-colors"
        >
          <span className="min-w-0">
            <span className="text-ink block font-medium group-hover:underline">{what(order)}</span>
            <span className="text-ink-muted text-sm tabular-nums">{number}</span>
          </span>
          <span className="flex items-center gap-3">
            <span className="text-ink tabular-nums whitespace-nowrap">
              {typeof order.amount === 'number' ? formatMoney(order.amount, locale) : ''}
            </span>
            <Badge tone={order.status === 'paid' ? 'success' : 'warning'}>
              {t(`statuses.${String(order.status)}`)}
            </Badge>
            <ArrowRight aria-hidden strokeWidth={1.5} className="text-ink-muted size-4" />
          </span>
        </Link>
        {entry.invoices.length ? (
          <p className="text-ink-muted -mt-2 mb-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {entry.invoices.map((one) => (
              <span key={String(one.id)} className="tabular-nums">
                {String(one.number)}
                {one.issuedOn ? ` · ${formatDate(String(one.issuedOn), locale)}` : ''}
              </span>
            ))}
          </p>
        ) : null}
        <RightLine order={order} withdrawn={entry.withdrawn} locale={locale} />
      </li>
    );
  };

  return (
    <div className="section">
      <div className="container-site">
        <PageHeading size="app">{account('payments')}</PageHeading>
        <p className="measure text-ink-body mt-3">{t('lead')}</p>

        {rows.length === 0 ? (
          <p className="text-ink-body mt-10">{t('empty')}</p>
        ) : (
          <>
            {waiting.length ? (
              <section className="mt-10">
                <h2 className="text-xl">{t('waiting')}</h2>
                <ul className="border-border mt-4 flex flex-col border-t">{waiting.map(row)}</ul>
              </section>
            ) : null}

            {settled.length ? (
              <section className="mt-12">
                <h2 className="text-xl">{t('history')}</h2>
                <ul className="border-border mt-4 flex flex-col border-t">{settled.map(row)}</ul>
              </section>
            ) : null}
          </>
        )}

        <p className="mt-12">
          <Link
            href={localePath('/nalog/pretplata', locale)}
            className="text-accent-text underline underline-offset-4"
          >
            {account('subscription')}
          </Link>
        </p>
      </div>
    </div>
  );
}

function refOf(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') return String((value as { id?: unknown }).id ?? '');
  return String(value);
}

interface RawOrder {
  line?: { title?: string | null } | null;
  id?: number | string;
  proformaNumber?: string;
  amount?: number;
  status?: string;
  course?: unknown;
  plan?: unknown;
}

interface RawInvoice {
  id?: number | string;
  number?: string;
  issuedOn?: string;
  order?: unknown;
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
