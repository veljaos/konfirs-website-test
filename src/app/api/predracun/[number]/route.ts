import { getTranslations } from 'next-intl/server';
import { currentViewer } from '@/lib/auth/viewer';
import { billingDetails } from '@/lib/commerce/billing';
import { proformaFromOrder, type RawOrder } from '@/lib/commerce/proforma-order';
import { proformaPdfAvailable, renderProformaPdf } from '@/lib/commerce/proforma-pdf';
import { payloadClient } from '@/lib/payload/client';
import { requestContext } from '@/lib/request-context';

/**
 * The pro forma as a file.
 *
 * The page at `/nalog/predracun/<number>` is what a reader looks at; this is
 * the same document as a PDF, for an e-mail or a bookkeeper's folder. Only
 * the buyer gets their own, and staff get any: the order is looked up by its
 * number and by the reader at once, exactly as the page does.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ number: string }> },
): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer) return new Response('signInFirst', { status: 401 });

  const { number } = await params;
  const { locale } = await requestContext();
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

  const order = found.docs[0] as unknown as RawOrder | undefined;
  if (!order) return new Response('notFound', { status: 404 });

  if (!proformaPdfAvailable()) {
    // No engine, no file. The page still shows everything this would say,
    // and a reader is sent back to it rather than handed a broken download.
    return new Response('notConfigured', { status: 503 });
  }

  const t = await getTranslations({ locale, namespace: 'proforma' });
  const billing = await billingDetails(locale);
  const proforma = proformaFromOrder({ order, number, billing, email: viewer.email });

  const result = await renderProformaPdf({
    proforma,
    locale,
    labels: {
      notAnInvoice: t('notAnInvoice'),
      issued: t('issued'),
      validUntil: t('validUntil'),
      payee: t('payee'),
      buyer: t('buyer'),
      description: t('description'),
      amount: t('amount'),
      perMonth: t('perMonth'),
      perYear: t('perYear'),
      seats: (count, unit) => t('seats', { count, unit }),
      vat: (rate) => t('vat', { rate }),
      total: t('total'),
      noVat: t('noVat'),
      howToPay: t('howToPay'),
      account: t('account'),
      bank: t('bank'),
      purpose: t('purpose'),
      reference: t('reference'),
      qrNote: t('qrNote'),
      issuedBy: (who) => t('issuedBy', { who }),
      writtenOnly: t('writtenOnly'),
      pibIs: (value) => t('pibIs', { value }),
      mbIs: (value) => t('mbIs', { value }),
    },
  });

  if (!result.ok) {
    payload.logger.error({ msg: 'A pro forma would not render', number, reason: result.reason });
    return new Response(result.reason, { status: 502 });
  }

  return new Response(new Uint8Array(result.pdf), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename="${proforma.number}.pdf"`,
      'cache-control': 'private, no-store',
    },
  });
}
