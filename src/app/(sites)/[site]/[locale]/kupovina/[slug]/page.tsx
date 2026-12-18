import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { PageHeading } from '@/components/content/page-heading';
import { CheckoutForm } from '@/components/academy/checkout-form';
import { currentViewer } from '@/lib/auth/viewer';
import { billingDetails } from '@/lib/commerce/billing';
import { cardAvailable } from '@/lib/academy/payments';
import { trainingBySlug } from '@/lib/academy/data';
import { coursePrice, orderable } from '@/lib/academy/pricing';
import { academySettings } from '@/lib/academy/settings';
import { formatMoney } from '@/lib/i18n/format';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { requireRoute } from '@/lib/routes';
import { isSiteKey } from '@/lib/site';

export const dynamic = 'force-dynamic';

/**
 * Buying a training.
 *
 * Only a signed-in reader gets here, because an order belongs to an account
 * and because the seats are handed out from one. A paid training with no
 * price refuses to be bought at all rather than taking somebody's details
 * for an amount nobody set.
 */
export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}) {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'kupovina');

  const viewer = await currentViewer();
  if (!viewer) {
    redirect(
      `${localePath('/nalog/prijava', locale)}?dalje=${encodeURIComponent(`/kupovina/${slug}`)}`,
    );
  }

  const found = await trainingBySlug(slug, locale, site);
  if (!found) notFound();
  const course = found as Record<string, unknown>;
  const t = await getTranslations('academy');

  if (course.pricing !== 'paid') redirect(localePath(`/kursevi/${slug}`, locale));

  const billing = await billingDetails();
  const settings = await academySettings();
  const price = coursePrice({
    priceNet: course.priceNet as number,
    seats: 1,
    vatRegistered: billing.vatRegistered ?? false,
  });

  const summary = (
    // The one panel this screen is about, so it is the raised one: more
    // ring and more shadow than the form beside it.
    <div className="border-border bg-surface depth-raised rounded-[var(--radius-lg)] border p-6">
      <h2 className="font-heading text-lg">{t('orderSummary')}</h2>
      <p className="text-ink-body mt-1 text-sm">{String(course.title ?? '')}</p>
      <dl className="mt-5 flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-ink-body">{t('pricePerSeat')}</dt>
          <dd className="tabular-nums whitespace-nowrap">{formatMoney(price.unit, locale)}</dd>
        </div>
        {price.vat ? (
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-ink-body">
              {t('vatLine', { rate: Math.round(price.vat.rate * 100) })}
            </dt>
            <dd className="tabular-nums whitespace-nowrap">
              {formatMoney(price.vat.amount, locale)}
            </dd>
          </div>
        ) : null}
      </dl>
      <div className="border-border mt-4 flex items-baseline justify-between gap-4 border-t pt-4">
        <span className="font-medium">{t('totalToPay')}</span>
        <span className="font-heading text-xl font-semibold tabular-nums whitespace-nowrap">
          {formatMoney(price.total, locale)}
        </span>
      </div>
      <p className="text-ink-muted mt-3 text-sm">{t('totalForOneSeat')}</p>
    </div>
  );

  return (
    <div className="section">
      <div className="container-site">
        <div className="measure">
          <PageHeading>{t('checkoutTitle')}</PageHeading>
          <p className="text-ink-body mt-4">{t('checkoutLead')}</p>
        </div>

        {orderable(course as never) ? (
          // Buyer on the left, what it comes to on the right, and on a
          // phone the summary first: a person scrolling a form wants to
          // know what they are agreeing to before they start filling it.
          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,34rem)_20rem] lg:items-start">
            <div className="order-2 min-w-0 lg:order-1">
              <CheckoutForm
                slug={slug}
                cardAvailable={cardAvailable()}
                defaults={{ name: viewer.company ?? viewer.name ?? '', pib: viewer.pib ?? null }}
                proformaHref={`${localePath('/nalog/predracun', locale)}/{number}`}
                unitNet={price.unit}
                vatRate={price.vat?.rate ?? 0}
                format={{ money: locale === 'en' ? 'en-GB' : 'sr-Latn-RS' }}
              />

              <section className="mt-10">
                <h2 className="text-lg">{t('refundTerms')}</h2>
                <p className="text-ink-body mt-2 text-sm">
                  {settings.refundTerms ?? t('refundTermsOpen')}
                </p>
                <p className="mt-2 text-sm">
                  <Link
                    href={localePath('/pravno/uslovi', locale)}
                    className="text-accent-text underline underline-offset-4"
                  >
                    {t('purchaseTerms')}
                  </Link>
                </p>
              </section>
            </div>

            <aside className="order-1 lg:sticky lg:top-28 lg:order-2 lg:self-start">
              {summary}
            </aside>
          </div>
        ) : (
          <Alert tone="info" className="measure mt-8">
            <p>{t('notOrderable')}</p>
          </Alert>
        )}
      </div>
    </div>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  // The checkout is never indexed: it is a page for one signed-in buyer.
  return { robots: { index: false, follow: false } };
}
