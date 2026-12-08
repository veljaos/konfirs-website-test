import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { OrderForm, type PlanChoice } from '@/components/commerce/order-form';
import { PageHeading } from '@/components/content/page-heading';
import { currentViewer } from '@/lib/auth/viewer';
import { billingDetails } from '@/lib/commerce/billing';
import { formatDate, formatMoneyWhole } from '@/lib/i18n/format';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { accountContext } from '../_lib';

export const dynamic = 'force-dynamic';

/**
 * The subscription: what it is now, what it could be, and the pro formas
 * already issued.
 *
 * There is no card field anywhere on this page. Konfirs is paid by transfer
 * and the subscription is switched on by hand once the payment is seen, which
 * the page says in its own words rather than leaving a reader to discover.
 */
export default async function SubscriptionPage({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { locale } = await accountContext(params);
  const viewer = await currentViewer();
  if (!viewer) redirect(`${localePath('/nalog/prijava', locale)}?dalje=%2Fnalog%2Fpretplata`);

  const t = await getTranslations('subscription');
  const account = await getTranslations('account');
  const payload = await payloadClient();
  const billing = await billingDetails(locale);

  const [plans, orders, subscriptions] = await Promise.all([
    payload.find({
      collection: 'plans',
      where: { and: [{ active: { equals: true } }, { comingLater: { not_equals: true } }] },
      sort: 'order',
      locale,
      limit: 20,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'orders',
      where: { user: { equals: viewer.id } },
      sort: '-createdAt',
      limit: 20,
      depth: 1,
      locale,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'subscriptions',
      where: { user: { equals: viewer.id } },
      sort: '-createdAt',
      limit: 20,
      depth: 1,
      locale,
      overrideAccess: true,
    }),
  ]);

  const priced = (plans.docs as unknown as RawPlan[]).filter(
    (plan) => typeof plan.price === 'number' && plan.price > 0,
  );

  const choices: PlanChoice[] = priced.map((plan) => ({
    slug: String(plan.slug ?? ''),
    name: String(plan.name ?? ''),
    priceLabel: `${formatMoneyWhole(plan.price as number, locale)} / ${
      plan.period === 'year' ? t('perYear') : t('perMonth')
    }`,
  }));

  const current = (subscriptions.docs as unknown as RawSubscription[]).find(
    (each) => each.status === 'active' || each.status === 'pending',
  );

  return (
    <div className="section">
      <div className="container-site">
        <PageHeading>{account('subscription')}</PageHeading>

        <section className="mt-10">
          <h2 className="text-xl">{t('now')}</h2>
          <dl className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-[auto_1fr]">
            <dt className="text-ink-body">{t('status')}</dt>
            <dd>{current ? t(`statuses.${current.status}`) : account('statusNone')}</dd>
            {current?.plan && typeof current.plan === 'object' ? (
              <>
                <dt className="text-ink-body">{t('plan')}</dt>
                <dd>{String((current.plan as RawPlan).name ?? '')}</dd>
              </>
            ) : null}
            {current?.validUntil ? (
              <>
                <dt className="text-ink-body">{t('validUntil')}</dt>
                <dd>{formatDate(current.validUntil, locale)}</dd>
              </>
            ) : null}
          </dl>
        </section>

        <section className="mt-12">
          <h2 className="text-xl">{t('choosePlan')}</h2>
          <p className="mt-3 measure text-ink-body">{t('howPaymentWorks')}</p>

          {!billing.bankAccount?.trim() ? (
            <Alert tone="warning" title={t('notReadyTitle')} className="mt-6 max-w-prose">
              <p>{t('notReadyBody')}</p>
            </Alert>
          ) : null}

          {choices.length === 0 ? (
            <Alert tone="info" title={t('noPlansTitle')} className="mt-6 max-w-prose">
              <p>{t('noPlansBody')}</p>
            </Alert>
          ) : (
            <div className="mt-6 max-w-xl">
              <OrderForm
                plans={choices}
                defaults={{ name: viewer.name, pib: '' }}
                proformaHref={`${localePath('/nalog/pretplata/predracun', locale)}/{number}`}
              />
            </div>
          )}
        </section>

        {orders.docs.length > 0 ? (
          <section className="mt-12">
            <h2 className="text-xl">{t('proformas')}</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {(orders.docs as unknown as RawOrder[]).map((order) => (
                <li key={String(order.id)}>
                  <Link
                    href={`${localePath('/nalog/pretplata/predracun', locale)}/${String(order.proformaNumber ?? '')}`}
                    className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 rounded-[var(--radius-sm)] border border-border p-4 hover:border-accent hover:bg-surface-sunken"
                  >
                    <span className="font-medium">{String(order.proformaNumber ?? '')}</span>
                    <span className="text-sm text-ink-body">
                      {typeof order.amount === 'number'
                        ? formatMoneyWhole(order.amount, locale)
                        : ''}
                    </span>
                    <span className="text-sm text-ink-body">
                      {t(`orderStatuses.${order.status}`)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <p className="mt-12">
          <Link
            href={localePath('/nalog', locale)}
            className="text-accent-text underline underline-offset-4"
          >
            {account('overview')}
          </Link>
        </p>
      </div>
    </div>
  );
}

interface RawPlan {
  id?: number | string;
  slug?: string;
  name?: string;
  price?: number;
  period?: string;
}

interface RawSubscription {
  status?: string;
  plan?: unknown;
  validUntil?: string | null;
}

interface RawOrder {
  id?: number | string;
  proformaNumber?: string;
  amount?: number;
  status?: string;
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
