import type { Metadata } from 'next';
import Link from 'next/link';
import QRCode from 'qrcode';
import { PayCard } from '@/components/academy/pay-card';
import { cardAvailable } from '@/lib/academy/payments';
import { notFound, redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { currentViewer } from '@/lib/auth/viewer';
import { billingDetails } from '@/lib/commerce/billing';
import { type Proforma } from '@/lib/commerce/proforma';
import { proformaFromOrder, type RawOrder } from '@/lib/commerce/proforma-order';
import { folioConfigured } from '@/lib/commerce/folio';
import { formatDate, formatMoney } from '@/lib/i18n/format';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { accountContext } from '../../_lib';

export const dynamic = 'force-dynamic';

/**
 * The pro forma invoice, as a page meant to be printed.
 *
 * One page for both things Konfirs sells by transfer: a Liro subscription and
 * a training on the Akademija. They differ in two lines, the description and
 * the period, and in nothing else: the account, the reference, the IPS code
 * and the VAT line are the same arithmetic, so one page it is.
 *
 * It is a page rather than a PDF on purpose. A page prints to PDF from every
 * browser, keeps Serbian letters as they are written, and costs the server
 * nothing; a generated PDF would mean a headless browser in production or a
 * font-folded approximation of somebody's name. The `proformaPdf` field on
 * the order is still there for the day an attached file is wanted.
 *
 * Only the buyer sees their own: the order is looked up by number and by the
 * reader at once.
 */
export default async function ProformaPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; number: string }>;
}) {
  const { locale } = await accountContext(params as Promise<{ site: string; locale: string }>);
  const { number } = await params;
  const viewer = await currentViewer();
  if (!viewer) {
    redirect(
      `${localePath('/nalog/prijava', locale)}?dalje=${encodeURIComponent(`/nalog/predracun/${number}`)}`,
    );
  }

  const staff = viewer.roles.includes('admin') || viewer.roles.includes('editor');
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'orders',
    where: {
      and: [
        { proformaNumber: { equals: number } },
        ...(staff ? [] : [{ user: { equals: viewer.id } }]),
      ],
    },
    limit: 1,
    depth: 1,
    locale,
    overrideAccess: true,
  });

  let order = found.docs[0] as unknown as RawOrder | undefined;

  // An address from before the two numbers became one. The order still knows
  // the number it was e-mailed under, so the link takes the reader to the
  // number the predračun actually carries rather than to a 404.
  if (!order) {
    const old = await payload.find({
      collection: 'orders',
      where: {
        and: [
          { legacyNumber: { equals: number } },
          ...(staff ? [] : [{ user: { equals: viewer.id } }]),
        ],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const moved = old.docs[0] as unknown as RawOrder | undefined;
    if (moved?.proformaNumber) {
      redirect(localePath(`/nalog/predracun/${moved.proformaNumber}`, locale));
    }
    order = moved;
  }
  if (!order) notFound();

  const t = await getTranslations('proforma');
  const billing = await billingDetails(locale);
  const proforma = proformaFromOrder({ order, number, billing, email: viewer.email });

  const qr = proforma.ips
    ? await QRCode.toDataURL(proforma.ips, { margin: 0, width: 420, errorCorrectionLevel: 'M' })
    : null;

  const paid = order.status === 'paid';

  return (
    <div className="section">
      <div className="container-site">
        <div className="mx-auto max-w-[46rem]">
          <p className="no-print">
            <Link
              href={localePath(
                order.kind === 'subscription' ? '/nalog/pretplata' : '/nalog/obuke',
                locale,
              )}
              className="text-accent-text underline underline-offset-4"
            >
              {t('back')}
            </Link>
          </p>

          {folioConfigured() ? (
            <p className="no-print mt-2">
              <a
                href={`/api/predracun/${proforma.number}`}
                className="text-accent-text underline underline-offset-4"
              >
                {t('downloadPdf')}
              </a>
            </p>
          ) : null}

          {paid ? (
            <Alert tone="success" className="mt-6 no-print">
              <p>{t('paid')}</p>
            </Alert>
          ) : null}

          {!paid && order.method === 'card' && cardAvailable() ? (
            <div className="mt-6 no-print">
              <PayCard orderId={Number(order.id)} />
            </div>
          ) : null}

          {!proforma.payable ? (
            <Alert tone="warning" title={t('notPayableTitle')} className="mt-6 no-print">
              <p>{t('notPayableBody')}</p>
            </Alert>
          ) : null}

          <article className="mt-8 rounded-[var(--radius)] border border-border p-6 md:p-10 print:border-0 print:p-0">
            <header className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <h1 className="text-2xl md:text-3xl">
                  {t('title')} {proforma.number}
                </h1>
                <p className="mt-2 text-sm text-ink-body">{t('notAnInvoice')}</p>
              </div>
              <dl className="text-sm">
                <div className="flex gap-2">
                  <dt className="text-ink-body">{t('issued')}</dt>
                  <dd>{formatDate(proforma.issuedAt, locale)}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-ink-body">{t('validUntil')}</dt>
                  <dd>{formatDate(proforma.validUntil, locale)}</dd>
                </div>
              </dl>
            </header>

            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              <Party heading={t('payee')} lines={payeeLines(proforma, t)} />
              <Party heading={t('buyer')} lines={buyerLines(proforma, t)} />
            </div>

            <table className="mt-10 w-full border-collapse text-start">
              <caption className="sr-only">{t('whatFor')}</caption>
              <thead>
                <tr className="border-b border-border-control text-start text-sm text-ink-body">
                  <th scope="col" className="py-2 text-start font-medium">
                    {t('description')}
                  </th>
                  <th scope="col" className="py-2 text-end font-medium">
                    {t('amount')}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <td className="py-3">
                    {proforma.planName}
                    {proforma.period ? (
                      <span className="block text-sm text-ink-body">
                        {proforma.period === 'year' ? t('perYear') : t('perMonth')}
                      </span>
                    ) : null}
                    {proforma.quantity ? (
                      <span className="block text-sm text-ink-body">
                        {t('seats', {
                          count: proforma.quantity,
                          unit: formatMoney(proforma.unitAmount ?? 0, locale),
                        })}
                      </span>
                    ) : null}
                  </td>
                  <td className="py-3 text-end tabular-nums">
                    {formatMoney(proforma.amount, locale)}
                  </td>
                </tr>
                {proforma.vat ? (
                  <tr className="border-b border-border">
                    <td className="py-3">{t('vat', { rate: proforma.vat.rate })}</td>
                    <td className="py-3 text-end tabular-nums">
                      {formatMoney(proforma.vat.amount, locale)}
                    </td>
                  </tr>
                ) : null}
                <tr>
                  <td className="py-3 font-medium">{t('total')}</td>
                  <td className="py-3 text-end font-medium tabular-nums">
                    {formatMoney(proforma.total, locale)}
                  </td>
                </tr>
              </tbody>
            </table>

            {proforma.vat ? null : <p className="mt-3 text-sm text-ink-body">{t('noVat')}</p>}

            {proforma.payable ? (
              <section className="mt-10 border-t border-border pt-8">
                <h2 className="text-lg">{t('howToPay')}</h2>
                <div className="mt-4 flex flex-wrap items-start gap-8">
                  <dl className="grid min-w-64 flex-1 gap-x-6 gap-y-1 sm:grid-cols-[auto_1fr]">
                    <dt className="text-ink-body">{t('account')}</dt>
                    <dd className="tabular-nums">{proforma.payee.account}</dd>
                    {proforma.payee.bankName ? (
                      <>
                        <dt className="text-ink-body">{t('bank')}</dt>
                        <dd>{proforma.payee.bankName}</dd>
                      </>
                    ) : null}
                    <dt className="text-ink-body">{t('purpose')}</dt>
                    <dd>{proforma.purpose}</dd>
                    {proforma.reference ? (
                      <>
                        <dt className="text-ink-body">{t('reference')}</dt>
                        <dd className="tabular-nums">{proforma.reference}</dd>
                      </>
                    ) : null}
                    <dt className="text-ink-body">{t('amount')}</dt>
                    <dd className="tabular-nums">{formatMoney(proforma.total, locale)}</dd>
                  </dl>
                  {qr ? (
                    <figure className="flex flex-col items-center gap-2">
                      {/* allow-bare-img: a data URI must not go through the
                          image optimiser, which has no URL to fetch, and the
                          QR has to stay exact to the pixel. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={qr} alt={t('qrAlt')} width={160} height={160} className="size-40" />
                      <figcaption className="text-xs text-ink-body">NBS IPS QR</figcaption>
                    </figure>
                  ) : null}
                </div>
                <p className="mt-4 measure text-sm text-ink-body">{t('qrNote')}</p>
              </section>
            ) : null}

            {proforma.note ? (
              <p className="mt-8 measure text-sm text-ink-body">{proforma.note}</p>
            ) : null}

            <footer className="mt-10 flex flex-wrap items-baseline justify-between gap-4 border-t border-border pt-6 text-sm text-ink-body">
              <p>{t('issuedBy', { who: proforma.signatory ?? proforma.payee.name })}</p>
              <p>{t('writtenOnly')}</p>
            </footer>
          </article>
        </div>
      </div>
    </div>
  );
}

function Party({ heading, lines }: { heading: string; lines: string[] }) {
  return (
    <div>
      <h2 className="text-sm font-medium text-ink-body">{heading}</h2>
      <address className="mt-2 not-italic">
        {lines.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </address>
    </div>
  );
}

type Translator = Awaited<ReturnType<typeof getTranslations<'proforma'>>>;

function payeeLines(proforma: Proforma, t: Translator): string[] {
  const { payee } = proforma;
  return [
    payee.name,
    payee.address,
    payee.city,
    payee.pib ? t('pibIs', { value: payee.pib }) : null,
    payee.mb ? t('mbIs', { value: payee.mb }) : null,
  ].filter((line): line is string => Boolean(line));
}

function buyerLines(proforma: Proforma, t: Translator): string[] {
  const { buyer } = proforma;
  return [
    buyer.name,
    buyer.address,
    buyer.city,
    buyer.pib ? t('pibIs', { value: buyer.pib }) : null,
    buyer.mb ? t('mbIs', { value: buyer.mb }) : null,
    buyer.email,
  ].filter((line): line is string => Boolean(line));
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
