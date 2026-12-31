import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { InviteToPlanForm, RemoveFromPlan } from '@/components/commerce/places-forms';
import { BuyerSwitch } from '@/components/prices/buyer-switch';
import { priceListLabels } from '@/components/prices/product-prices';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { subscriptionIsCurrent } from '@/lib/access';
import { OrderForm, type PlanChoice } from '@/components/commerce/order-form';
import { PageHeading } from '@/components/content/page-heading';
import { currentViewer } from '@/lib/auth/viewer';
import { billingDetails } from '@/lib/commerce/billing';
import { formatDate, formatMoneyWhole } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { rightsTexts } from '@/lib/commerce/withdrawal/page';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { productView } from '@/lib/prices/store';
import { pricePrinter } from '@/lib/prices/words';
import { accountContext } from '../_lib';

export const dynamic = 'force-dynamic';

/**
 * The subscription: what it is now, what it could be, and the pro formas
 * already issued.
 *
 * There is no card field anywhere on this page. Konfirs is paid by transfer
 * and the subscription is switched on once the payment is seen, which the
 * page says in its own words rather than leaving a reader to discover.
 */
export default async function SubscriptionPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await accountContext(params);
  const viewer = await currentViewer();
  const query = await searchParams;
  const wanted = typeof query.paket === 'string' ? query.paket : null;
  if (!viewer) {
    const next = `/nalog/pretplata${wanted ? `?paket=${encodeURIComponent(wanted)}` : ''}`;
    redirect(`${localePath('/nalog/prijava', locale)}?dalje=${encodeURIComponent(next)}`);
  }

  const t = await getTranslations('subscription');
  const account = await getTranslations('account');
  const payload = await payloadClient();
  const billing = await billingDetails(locale);

  const [plans, orders, subscriptions] = await Promise.all([
    plansOnSale(locale),
    payload.find({
      collection: 'orders',
      where: { and: [{ user: { equals: viewer.id } }, { kind: { equals: 'subscription' } }] },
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

  const words = await getTranslations();
  const print = pricePrinter(words as never, locale, billing.vatRegistered === true);
  const choices: PlanChoice[] = plans.map((plan) => ({
    slug: plan.slug,
    name: plan.name,
    product: plan.product,
    // What this account pays. The price for clients is on the page for
    // everybody; here a client sees the figure that will be on the document.
    price: print.view(
      viewer.client && plan.price.client
        ? { ...plan.price, regular: plan.price.client, client: null }
        : plan.price,
    ),
  }));
  const labels = priceListLabels(words);
  // Somebody came for a plan that is not sold today. Nothing is chosen for
  // them then: the first on the list is not what they asked for.
  const gone = wanted !== null && !choices.some((one) => one.slug === wanted);

  const rows = subscriptions.docs as unknown as RawSubscription[];
  const mine = rows.filter(
    (each) =>
      each.status === 'pending' ||
      (each.status === 'active' && subscriptionIsCurrent(each as never)),
  );
  const people = await peopleIn(
    mine
      .filter((one) => one.status === 'active' && Number(one.places ?? 1) > 1)
      .map((one) => one.id),
  );
  // Access that comes from somebody else, or from being a client.
  const given = viewer.subscriptions.length > rows.length;

  return (
    <div className="section">
      <div className="container-site">
        <PageHeading size="app">{account('subscription')}</PageHeading>

        <section className="mt-10">
          <h2 className="text-xl">{t('now')}</h2>
          {viewer.client ? (
            <p className="text-ink-body measure mt-3">{t('clientOpens')}</p>
          ) : given ? (
            <p className="text-ink-body measure mt-3">{t('givenToYou')}</p>
          ) : null}
          {mine.length ? (
            <ul className="mt-4 flex max-w-2xl flex-col gap-4">
              {mine.map((one) => {
                const plan =
                  one.plan && typeof one.plan === 'object' ? (one.plan as RawPlan) : null;
                const places = Number(one.places ?? 1);
                const inside = people.filter((each) => each.subscription === one.id);
                const free = places - 1 - inside.length;
                return (
                  <li key={one.id} className="border-border rounded-[var(--radius)] border p-5">
                    <p className="flex flex-wrap items-center gap-3">
                      <span className="font-medium">{plan?.name}</span>
                      <Badge tone={one.status === 'active' ? 'success' : 'warning'}>
                        {t(`statuses.${String(one.status)}`)}
                      </Badge>
                    </p>
                    {one.validUntil ? (
                      <p className="text-ink-body mt-1 text-sm">
                        {t('validUntil')} {formatDate(one.validUntil, locale)}
                      </p>
                    ) : null}
                    {one.status === 'active' && places > 1 ? (
                      <div className="border-border mt-5 border-t pt-5" data-places>
                        <h3 className="font-medium">{t('places.title')}</h3>
                        <p className="text-ink-body mt-1 text-sm">
                          {t('places.lead', { count: places })}
                        </p>
                        <ul className="mt-4 flex flex-col">
                          <li className="border-border flex flex-wrap items-center gap-3 border-b py-3">
                            <span className="min-w-0 break-words">{viewer.email}</span>
                            <Badge tone="neutral">{t('places.payer')}</Badge>
                          </li>
                          {inside.map((each) => (
                            <li
                              key={each.id}
                              className="border-border flex flex-wrap items-center justify-between gap-3 border-b py-3"
                            >
                              <span className="flex min-w-0 flex-wrap items-center gap-3">
                                <span className="min-w-0 break-words">{each.email}</span>
                                <Badge tone={each.status === 'accepted' ? 'success' : 'warning'}>
                                  {t(`places.statuses.${each.status}`)}
                                </Badge>
                              </span>
                              <RemoveFromPlan id={each.id} />
                            </li>
                          ))}
                        </ul>
                        <div className="mt-5">
                          {free > 0 ? (
                            <InviteToPlanForm subscription={one.id} free={free} />
                          ) : (
                            <p className="text-ink-body text-sm">{t('places.noFreePlace')}</p>
                          )}
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : viewer.client || given ? null : (
            <p className="mt-4">{account('statusNone')}</p>
          )}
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
            <div className="mt-6 max-w-2xl">
              {gone ? (
                <Alert tone="info" className="mb-6">
                  {t('errors.planClosed')}
                </Alert>
              ) : null}
              <BuyerSwitch labels={labels.buyer} className="mb-6" />
              <OrderForm
                plans={choices}
                chosen={wanted}
                priceLabels={labels.prices}
                defaults={{
                  name: viewer.company ?? viewer.name,
                  person: viewer.name,
                  pib: viewer.pib ?? '',
                }}
                proformaHref={`${localePath('/nalog/predracun', locale)}/{number}`}
                rights={await rightsTexts(
                  [{ treatment: 'service', course: null }],
                  locale,
                  plans.map((plan) => plan.thing),
                )}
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
                    href={`${localePath('/nalog/predracun', locale)}/${String(order.proformaNumber ?? '')}`}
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

/** Every package that can be ordered today, in the order of the catalogue. */
async function plansOnSale(locale: Locale) {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'products',
    where: { state: { equals: 'shown' } },
    sort: '_order',
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  const products = await Promise.all(docs.map((one) => productView(one.id, locale)));
  return products.flatMap((product) =>
    (product?.plans ?? [])
      // One that has its own button somewhere else is bought there.
      .filter((plan) => plan.buyable && !plan.cta.href)
      .map((plan) => ({
        ...plan,
        product: product?.name ?? '',
        thing: { product: product?.slug, opens: plan.opens },
      })),
  );
}

async function peopleIn(subscriptions: number[]) {
  if (!subscriptions.length) return [];
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'planSeats',
    where: {
      and: [{ subscription: { in: subscriptions } }, { status: { not_equals: 'revoked' } }],
    },
    sort: 'createdAt',
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  return docs.map((row) => ({
    id: row.id,
    email: row.email,
    status: row.status,
    subscription: relationId(row.subscription),
  }));
}

interface RawPlan {
  name?: string;
}

interface RawSubscription {
  id: number;
  status?: string;
  plan?: unknown;
  places?: number | null;
  validUntil?: string | null;
}

interface RawOrder {
  id?: number | string;
  proformaNumber?: string;
  amount?: number;
  status?: string;
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
