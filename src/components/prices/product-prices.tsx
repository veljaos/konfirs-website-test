import { getTranslations } from 'next-intl/server';
import {
  PriceList,
  type DetailSection,
  type PriceListBundle,
  type PriceListLabels,
  type PriceListPlan,
} from '@/components/sections/price-list';
import type { ConfiguratorData } from '@/components/sections/plan-configurator';
import { priceLabels } from '@/components/prices/price';
import { billingDetails } from '@/lib/commerce/billing';
import { formatNumber } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { enquiryPath } from '@/lib/liro';
import { saving, VAT_RATE } from '@/lib/prices/model';
import { productView, type BundleView, type PriceView } from '@/lib/prices/store';
import { pricePrinter, type PricePrinter } from '@/lib/prices/words';
import { siteOrigin, type SiteKey } from '@/lib/site';

type T = Awaited<ReturnType<typeof getTranslations>>;

export function priceListLabels(t: T): PriceListLabels {
  return {
    prices: priceLabels(t as never),
    buyer: {
      legend: t('prices.buyerLegend'),
      company: t('prices.buyerCompany'),
      person: t('prices.buyerPerson'),
    },
    what: t('prices.what'),
    price: t('prices.price'),
    included: t('prices.included'),
    available: t('prices.available'),
    no: t('prices.no'),
    allOnRequest: t('prices.addOnsOnRequest'),
    bundles: t('prices.bundles'),
    saving: t('prices.saving'),
  };
}

/** A bundle as a card. The link is there only while it can really be bought. */
export function bundleCard(
  bundle: BundleView,
  print: PricePrinter,
  t: T,
  locale: Locale,
): PriceListBundle {
  const amount = bundle.price.regular.kind === 'amount' ? bundle.price.regular.amount : null;
  const saved = bundle.apart.regular === null ? null : saving(amount, [bundle.apart.regular, 0]);
  return {
    key: String(bundle.id),
    name: bundle.name,
    description: bundle.description,
    parts: bundle.parts.map((part) => part.name),
    price: print.view(bundle.price),
    saving: saved === null ? null : print.amount(saved),
    cta: bundle.buyable
      ? { label: t('prices.order'), href: localePath(`/kupovina/${bundle.slug}`, locale) }
      : null,
  };
}

const net = (price: PriceView): number | null =>
  price.regular.kind === 'amount' ? price.regular.amount : null;

/**
 * One product from the catalogue, drawn as its price list.
 *
 * The one place that turns what the catalogue says into what the page shows.
 * A product nobody has added yet, or one that is hidden, draws nothing.
 */
export async function ProductPrices({
  product: which,
  site,
  locale,
  eyebrow,
  heading,
  intro,
  detailsHeading,
  detailsNote,
  note,
  anchor,
  spacing,
  centred,
  configurator,
  resolve,
}: {
  product: number | string;
  site: SiteKey;
  locale: Locale;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  detailsHeading?: string | null;
  detailsNote?: string | null;
  note?: string | null;
  anchor?: string | null;
  spacing?: 'normal' | 'tight' | 'loose' | null;
  centred?: boolean;
  configurator?: boolean;
  /** What is done with every link: the demo, and links to pages that are gone. */
  resolve?: (link: {
    label: string;
    href: string;
  }) => { label?: string | null; href?: string | null } | null;
}) {
  const product = await productView(which, locale);
  if (!product) return null;
  const t = await getTranslations();
  const billing = await billingDetails();
  const vat = billing.vatRegistered === true;
  const print = pricePrinter(t as never, locale, vat);
  // Only konfirs.com has a contact page; the application has its own.
  const enquiry =
    site === 'liro'
      ? enquiryPath(locale)
      : `${site === 'www' ? '' : siteOrigin('www')}${localePath('/kontakt', locale)}`;

  const plans: PriceListPlan[] = product.plans.map((plan) => {
    const announced = plan.state === 'announced';
    const own =
      plan.cta.label && plan.cta.href ? { label: plan.cta.label, href: plan.cta.href } : null;
    const usual = plan.buyable
      ? {
          label: plan.cta.label ?? t('prices.order'),
          href:
            plan.cta.href ??
            `${localePath('/nalog/pretplata', locale)}?paket=${encodeURIComponent(plan.slug)}`,
        }
      : {
          label: t('prices.enquire'),
          href: `${enquiry}?poruka=${encodeURIComponent(t('prices.enquiryMessage', { product: product.name, plan: plan.name }))}`,
        };
    const link = own ?? usual;
    return {
      key: plan.slug,
      name: plan.name,
      description: plan.description,
      features: plan.features,
      highlight: plan.highlight,
      badge: announced ? t('prices.announced') : plan.highlight ? plan.badge : null,
      price: print.view(plan.price),
      cta: announced ? null : resolve ? resolve(link) : link,
    };
  });

  const amountOf = (value: number, unit: string) =>
    [formatNumber(value, { decimals: value % 1 === 0 ? 0 : 2 }, locale), unit]
      .filter(Boolean)
      .join('\u00a0');

  const sections: DetailSection[] = [
    {
      key: 'modules',
      title: t('prices.modules'),
      rows: product.modules.map((one) => ({
        key: `m${String(one.id)}`,
        name: one.name,
        description: one.description,
        cells: product.plans.map((plan) => ({ state: one.inPlans[String(plan.id)] ?? 'no' })),
        price: print.view(one.price),
      })),
    },
    {
      key: 'limits',
      title: t('prices.limits'),
      rows: product.limits
        .filter((one) => product.plans.some((plan) => String(plan.id) in one.inPlans))
        .map((one) => ({
          key: `l${String(one.id)}`,
          name: one.name,
          cells: product.plans.map((plan) => {
            const has = one.inPlans[String(plan.id)];
            return has === undefined
              ? { state: 'no' as const }
              : { text: has === 'unlimited' ? t('prices.unlimited') : amountOf(has, one.unit) };
          }),
          price: null,
        })),
    },
    {
      key: 'addons',
      title: t('prices.addOns'),
      rows: [
        ...product.addOns.flatMap((one) => {
          const cells = product.plans.map((plan) => ({
            state: one.inPlans[String(plan.id)] ?? ('no' as const),
          }));
          const row = {
            key: `a${String(one.id)}`,
            name: one.unit ? `${one.name}, ${one.unit}` : one.name,
            description: one.description,
            cells,
            price: print.view(one.price),
          };
          return [
            row,
            ...one.steps.map((step) => ({
              key: `a${String(one.id)}-${String(step.from)}`,
              name: t('prices.stepRow', { name: one.name, count: step.from }),
              cells,
              price: print.view(step.price),
            })),
          ];
        }),
        // What one step above a limit costs, for each limit that has steps.
        ...product.limits
          .filter((one) => one.step !== null)
          .map((one) => ({
            key: `s${String(one.id)}`,
            name: t('prices.limitStep', {
              name: one.name,
              step: amountOf(one.step ?? 1, one.unit),
            }),
            cells: product.plans.map((plan) => ({
              state:
                one.inPlans[String(plan.id)] === 'unlimited'
                  ? ('included' as const)
                  : ('available' as const),
            })),
            price: print.view(one.stepPrice[String(product.plans[0]?.id)] ?? NO_PRICE),
          })),
      ],
    },
  ].filter((one) => one.rows.length > 0);

  const slugOf = new Map(product.plans.map((plan) => [String(plan.id), plan.slug]));
  const bySlug = <V,>(from: Record<string, V>): Record<string, V> =>
    Object.fromEntries(
      Object.entries(from).flatMap(([at, value]) => {
        const slug = slugOf.get(at);
        return slug ? [[slug, value] as const] : [];
      }),
    );
  const available = Object.fromEntries(
    product.plans.map((plan) => [plan.slug, 'available' as const]),
  );

  const tool: ConfiguratorData | null =
    configurator && product.plans.length > 0
      ? {
          plans: product.plans.map((plan) => ({
            key: plan.slug,
            name: plan.name,
            net: net(plan.price),
            period: plan.price.period,
          })),
          switches: [
            ...product.modules.map((one) => ({
              key: `m${String(one.id)}`,
              name: one.name,
              states: bySlug(one.inPlans),
              net: net(one.price),
              period: one.price.period,
            })),
            ...product.addOns
              .filter((one) => !one.unit)
              .map((one) => ({
                key: `a${String(one.id)}`,
                name: one.name,
                states: bySlug(one.inPlans),
                net: net(one.price),
                period: one.price.period,
              })),
          ],
          numbers: [
            ...product.limits
              .filter((one) => one.step !== null)
              .map((one) => ({
                key: `l${String(one.id)}`,
                name: one.name,
                unit: one.unit,
                states: available,
                has: bySlug(one.inPlans),
                step: one.step ?? 1,
                net: Object.fromEntries(
                  Object.entries(bySlug(one.stepPrice)).map(([key, price]) => [key, net(price)]),
                ),
                period: Object.values(one.stepPrice)[0]?.period ?? 'month',
                higher: [],
              })),
            ...product.addOns
              .filter((one) => one.unit)
              .map((one) => ({
                key: `a${String(one.id)}`,
                name: one.name,
                unit: one.unit,
                states: bySlug(one.inPlans),
                net: Object.fromEntries(product.plans.map((plan) => [plan.slug, net(one.price)])),
                period: one.price.period,
                higher: one.steps.map((step) => ({ from: step.from, each: net(step.price) })),
              })),
          ],
          vatRate: vat ? VAT_RATE : 0,
          language: locale === 'en' ? 'en-GB' : 'sr-Latn-RS',
          enquiryHref: enquiry,
          labels: {
            heading: t('prices.configureHeading'),
            plan: t('prices.configurePlan'),
            modules: t('prices.configureModules'),
            numbers: t('prices.configureNumbers'),
            numbersHint: t('prices.configureNumbersHint'),
            inPlan: t.raw('prices.configureInPlan') as string,
            summary: t('prices.configureSummary'),
            included: t('prices.included'),
            added: t('prices.configureAdded'),
            unavailable: t('prices.no'),
            total: t('prices.configureTotal'),
            net: t('prices.net'),
            gross: t('prices.gross'),
            periods: { month: t('prices.perMonth'), year: t('prices.perYear'), once: '' },
            priceInWriting: t('prices.configureInWriting'),
            enquire: t('prices.configureEnquire'),
            reset: t('prices.configureReset'),
          },
        }
      : null;

  return (
    <PriceList
      eyebrow={eyebrow}
      heading={heading}
      intro={intro}
      plans={plans}
      details={sections}
      detailsHeading={detailsHeading}
      detailsNote={detailsNote}
      bundles={product.bundles.map((one) => bundleCard(one, print, t, locale))}
      note={note}
      anchor={anchor}
      spacing={spacing}
      centred={centred}
      labels={priceListLabels(t)}
      configurator={tool}
    />
  );
}

const NO_PRICE: PriceView = {
  regular: { kind: 'onRequest', amount: null },
  client: null,
  clientFree: 0,
  period: 'once',
  trial: false,
  upTo: null,
  until: null,
};
