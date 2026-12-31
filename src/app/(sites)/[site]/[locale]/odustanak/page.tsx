import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { WithdrawalForm, type WithdrawableOrder } from '@/components/commerce/withdrawal-form';
import { PageHeading } from '@/components/content/page-heading';
import { currentViewer } from '@/lib/auth/viewer';
import { withdrawalTexts } from '@/lib/commerce/withdrawal/page';
import { rightOf } from '@/lib/commerce/withdrawal/purchase';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { forReader } from '@/lib/request-context';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';

export const dynamic = 'force-dynamic';

/**
 * "Odustanak od kupovine": the right in words, the statement as a form, and
 * the prescribed form for whoever would rather send that one.
 */
export default async function WithdrawalPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'odustanak');

  const t = await getTranslations('withdrawal');
  const { predracun } = await searchParams;
  const viewer = await currentViewer();
  const { settings, fill } = await withdrawalTexts(locale);
  const said = await forReader(
    { lead: fill(settings.pageLead), notice: fill(settings.notice) },
    locale,
  );
  const form = await forReader(
    settings.form.map((block) => ({ kind: block.kind, text: fill(block.text ?? '') })),
    locale,
  );
  const orders = viewer ? await openToWithdraw(viewer.id) : [];

  return (
    <div className="section">
      <div className="container-site">
        <div className="measure">
          <PageHeading>{t('title')}</PageHeading>
          {said.lead ? (
            <p className="text-ink-body mt-4 text-lg whitespace-pre-line">{said.lead}</p>
          ) : null}
        </div>

        <section className="mt-12" id="izjava">
          <h2 className="text-2xl">{t('write')}</h2>
          {viewer ? null : (
            <p className="text-ink-body measure mt-2">
              {t.rich('signedOut', {
                link: (chunks) => (
                  <Link
                    href={`${localePath('/nalog/prijava', locale)}?dalje=%2Fodustanak`}
                    className="text-accent-text underline underline-offset-4"
                  >
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          )}
          <div className="mt-6">
            <WithdrawalForm
              orders={orders}
              chosen={typeof predracun === 'string' ? predracun : ''}
              defaults={{ name: viewer?.name ?? '', email: viewer?.email ?? '' }}
            />
          </div>
        </section>

        {said.notice ? (
          <section className="mt-16">
            <h2 className="text-2xl">{t('right')}</h2>
            <p className="measure mt-4 whitespace-pre-line">{said.notice}</p>
          </section>
        ) : null}

        {form.length ? (
          <section className="mt-16">
            <h2 className="text-2xl">{t('form')}</h2>
            <p className="text-ink-body measure mt-2">{t('formLead')}</p>
            <div
              // The words are prescribed, and prescribed in Serbian.
              {...(locale === 'en' && { lang: 'sr-Latn', translate: 'no' as const })}
              className="border-border measure mt-6 flex flex-col gap-3 rounded-[var(--radius)] border p-6"
            >
              {form.map((block, index) =>
                block.kind === 'title' ? (
                  <h3 key={index} className="text-lg">
                    {block.text}
                  </h3>
                ) : (
                  <p key={index} className="whitespace-pre-line">
                    {block.text}
                  </p>
                ),
              )}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

/** What this person bought as a private buyer and has not withdrawn from. */
async function openToWithdraw(user: number): Promise<WithdrawableOrder[]> {
  const payload = await payloadClient();
  const [orders, withdrawals] = await Promise.all([
    payload.find({
      collection: 'orders',
      where: { and: [{ user: { equals: user } }, { status: { in: ['issued', 'paid'] } }] },
      sort: '-createdAt',
      limit: 50,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'withdrawals',
      where: { user: { equals: user } },
      limit: 100,
      depth: 0,
      overrideAccess: true,
    }),
  ]);
  const sent = new Set(withdrawals.docs.map((one) => relationId(one.order)));
  return (orders.docs as unknown as Record<string, unknown>[])
    .filter((order) => rightOf(order).applies && !sent.has(relationId(order.id)))
    .map((order) => ({
      number: String(order.proformaNumber),
      title: (order.line as { title?: string } | null)?.title ?? '',
    }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'odustanak')) return {};
  const t = await getTranslations({ locale, namespace: 'withdrawal' });
  return pageMetadata({
    site,
    locale,
    path: '/odustanak',
    title: t('title'),
    description: t('lead'),
  });
}
