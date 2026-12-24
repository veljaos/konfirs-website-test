import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Beside } from '@/components/content/related-pages';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { FORM_CARD } from '@/components/sections/section';
import { PageHeading } from '@/components/content/page-heading';
import { VerifyUpload } from '@/components/academy/verify-upload';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'provera')) return {};
  const t = await getTranslations({ locale, namespace: 'academy' });
  return pageMetadata({
    site,
    locale,
    path: '/provera',
    title: t('verifyTitle'),
    description: t('verifyLead'),
  });
}

/**
 * The way in for somebody who has a document but not its QR: type the
 * number, or upload the PDF.
 *
 * The form is a plain GET to the numbered page, so it works with no
 * JavaScript and the result has an address somebody can send on.
 */
export default async function VerifyIndex({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { site, locale: localeParam } = await params;
  if (!isSiteKey(site) || !isLocale(localeParam)) notFound();
  requireRoute(site, 'provera');
  const locale = localeParam;

  const t = await getTranslations('academy');

  async function go(formData: FormData) {
    'use server';
    const number = String(formData.get('number') ?? '')
      .trim()
      .toUpperCase();
    if (!/^[A-Z]{1,6}-\d{4}-\d{1,8}$/.test(number)) return;
    redirect(localePath(`/provera/${encodeURIComponent(number)}`, locale));
  }

  return (
    <>
      <div className="section">
        <div className="container-site">
          <div className="centred">
            <PageHeading>{t('verifyTitle')}</PageHeading>
            <p className="text-lead text-ink-body mt-3">{t('verifyLead')}</p>
          </div>

          <div className={cn(FORM_CARD, 'mt-10')}>
            <form action={go} className="flex flex-col gap-4">
              <Field id="number" label={t('verifyNumber')} hint="KA-C86A-K842-06FX-4VTR">
                {(props) => (
                  <Input {...props} name="number" autoComplete="off" className="max-w-sm" />
                )}
              </Field>
              <Button type="submit" size="hero" className="self-start">
                {t('verifyCheck')}
              </Button>
            </form>

            <section className="mt-12">
              <h2 className="text-xl">{t('verifyUpload')}</h2>
              <p className="text-ink-body mt-2">{t('verifyUploadHint')}</p>
              <div className="mt-4">
                <VerifyUpload />
              </div>
            </section>
          </div>
        </div>
      </div>
      <Beside site={site} locale={locale} path="/provera" />
    </>
  );
}
