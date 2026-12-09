import type { Metadata } from 'next';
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

  return (
    <div className="section">
      <div className="container-site">
        <div className="measure">
          <PageHeading>{t('checkoutTitle')}</PageHeading>
          <p className="mt-3 text-lg font-medium">{String(course.title ?? '')}</p>
          <p className="text-ink-body mt-4">{t('checkoutLead')}</p>

          {orderable(course as never) ? (
            <>
              <dl className="border-border mt-8 flex flex-col gap-2 rounded-lg border p-6">
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">
                    {t('price')} · {t('pricePerSeat')}
                  </dt>
                  <dd className="font-medium">
                    {t('priceNet', { amount: formatMoney(price.unit, locale) })}
                  </dd>
                </div>
                {price.vat ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-muted">PDV 20%</dt>
                    <dd>{formatMoney(price.vat.amount, locale)}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">{t('priceTotal', { amount: '' }).trim()}</dt>
                  <dd className="font-medium">{formatMoney(price.total, locale)}</dd>
                </div>
              </dl>

              <div className="mt-8">
                <CheckoutForm
                  slug={slug}
                  cardAvailable={cardAvailable()}
                  defaults={{ name: viewer.company ?? viewer.name ?? '', pib: viewer.pib ?? null }}
                  proformaHref={`${localePath('/nalog/predracun', locale)}/{number}`}
                />
              </div>

              <section className="mt-10">
                <h2 className="text-lg">{t('refundTerms')}</h2>
                <p className="text-ink-body text-small mt-2">
                  {settings.refundTerms ?? t('refundTermsOpen')}
                </p>
              </section>
            </>
          ) : (
            <Alert tone="info" className="mt-8">
              <p>{t('notOrderable')}</p>
            </Alert>
          )}
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  // The checkout is never indexed: it is a page for one signed-in buyer.
  return { robots: { index: false, follow: false } };
}
