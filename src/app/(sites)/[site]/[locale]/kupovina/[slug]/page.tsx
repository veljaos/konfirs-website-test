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
import { sellableBySlug } from '@/lib/academy/sellable';
import { academySettings } from '@/lib/academy/settings';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { inForce, quote, VAT_RATE } from '@/lib/prices/model';
import { asking } from '@/lib/prices/store';
import { forReader } from '@/lib/request-context';
import { requireRoute } from '@/lib/routes';
import { isSiteKey } from '@/lib/site';

export const dynamic = 'force-dynamic';

/**
 * Buying a training, or several of them together.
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

  const found = await sellableBySlug(slug);
  if (!found) {
    // A free training is not bought; it is opened from its own page.
    const course = await trainingBySlug(slug, locale, site);
    if (course) redirect(localePath(`/kursevi/${slug}`, locale));
    notFound();
  }
  const viewer = await currentViewer();
  if (!viewer) {
    redirect(
      `${localePath('/nalog/prijava', locale)}?dalje=${encodeURIComponent(`/kupovina/${slug}`)}`,
    );
  }

  const t = await getTranslations('academy');
  const billing = await billingDetails();
  const settings = await academySettings();
  const ask = asking({ client: viewer.client });
  const rows = inForce(found.rows, ask);
  const title = await forReader(found.titles[locale] ?? found.what.title, locale);

  return (
    <div className="section">
      <div className="container-site">
        <div className="measure">
          <PageHeading>{t('checkoutTitle')}</PageHeading>
          <p className="text-ink-body mt-4">{t('checkoutLead')}</p>
        </div>

        {quote(rows, 1, ask).total !== null ? (
          <div className="mt-8">
            <CheckoutForm
              slug={slug}
              title={title}
              cardAvailable={cardAvailable()}
              defaults={{ name: viewer.company ?? viewer.name, pib: viewer.pib ?? null }}
              proformaHref={`${localePath('/nalog/predracun', locale)}/{number}`}
              rows={rows}
              asking={ask}
              vatRate={billing.vatRegistered === true ? VAT_RATE : 0}
              language={locale === 'en' ? 'en-GB' : 'sr-Latn-RS'}
            >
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
            </CheckoutForm>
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
