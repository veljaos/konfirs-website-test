import { getTranslations } from 'next-intl/server';
import { EngineError, engineConfigured, renderDocument } from '@/lib/documents/engine';
import { billingDetails } from '@/lib/commerce/billing';
import { formatDate } from '@/lib/i18n/format';
import { payloadClient } from '@/lib/payload/client';
import { priceListDocument } from '@/lib/prices/price-list-pdf';
import { serviceGroups, serviceListChanged } from '@/lib/prices/services';
import { asking } from '@/lib/prices/store';
import { pricePrinter } from '@/lib/prices/words';

export const dynamic = 'force-dynamic';

type Row = Record<string, unknown>;
const words = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const list = (value: unknown): Row[] => (Array.isArray(value) ? (value as Row[]) : []);

/**
 * "Preuzmite cenovnik": the page /cenovnik as one PDF, with the date it was
 * last changed. In Serbian Latin, like every document made here.
 *
 * The file is kept until something on the list changes, or the day does: a
 * price can have a day from which it is valid.
 */
let kept: { key: string; pdf: Uint8Array } | null = null;

export async function GET(): Promise<Response> {
  if (!engineConfigured()) return new Response('Not configured', { status: 503 });
  const changed = await serviceListChanged();
  const ask = asking();
  const key = `${changed ?? ''}|${JSON.stringify(ask)}`;

  if (kept?.key !== key) {
    try {
      kept = { key, pdf: await draw(changed) };
    } catch (error) {
      const code = error instanceof EngineError ? error.code : 'unknown';
      (await payloadClient()).logger.error({ err: error, msg: `Price list not drawn: ${code}` });
      return new Response('Price list could not be drawn', { status: 503 });
    }
  }
  return new Response(Buffer.from(kept.pdf), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': 'attachment; filename="Konfirs-cenovnik.pdf"',
      'cache-control': 'no-store',
    },
  });
}

async function draw(changed: string | null): Promise<Uint8Array> {
  const payload = await payloadClient();
  const [t, billing, groups, page] = await Promise.all([
    getTranslations({ locale: 'sr' }),
    billingDetails(),
    serviceGroups('sr', 'www'),
    payload.find({
      collection: 'pages',
      where: { and: [{ site: { equals: 'www' } }, { slug: { equals: 'cenovnik' } }] },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    }),
  ]);
  const block = list((page.docs[0] as unknown as Row | undefined)?.blocks).find(
    (one) => one.blockType === 'servicePrices',
  );
  const included = (block?.included ?? {}) as Row;
  const rules = (block?.rules ?? {}) as Row;
  const print = pricePrinter(t as never, 'sr', billing.vatRegistered === true);

  const notes = [
    ...list(block?.notes).map((one) => words(one.text)),
    [
      words(included.title),
      words(included.lead),
      ...list(included.items).map((one) => words(one.text)),
      words(included.after),
    ]
      .filter(Boolean)
      .map((one) => `${one.replace(/[.:;]$/, '')}.`)
      .join(' '),
    ...list(rules.items).map((one) =>
      [words(one.title), words(one.text)].filter(Boolean).join('. '),
    ),
  ].filter(Boolean);

  const { pdf } = await renderDocument(
    priceListDocument(
      groups,
      {
        title: words((page.docs[0] as unknown as Row | undefined)?.title),
        issuer: {
          name: words(billing.companyName),
          address: [words(billing.address), words(billing.city)].filter(Boolean),
          email: 'office@konfirs.com',
          pib: words(billing.pib),
          maticniBroj: words(billing.mb),
        },
        changed: changed ? formatDate(changed, 'sr') : '',
        labels: {
          changed: t('servicePrices.changed'),
          currency: t('servicePrices.currency'),
          vat: t('servicePrices.vat'),
          service: t('servicePrices.service'),
          client: t('servicePrices.clientPrice'),
          regular: t('servicePrices.regularPrice'),
        },
        allNet: t('servicePrices.allNet'),
        notes,
      },
      (row) => print.view(row.price),
    ),
  );
  return pdf;
}
