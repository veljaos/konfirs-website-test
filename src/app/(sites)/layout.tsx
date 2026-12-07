import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { fontVariables } from '@/lib/fonts';
import { LOCALE_META } from '@/lib/i18n/locales';
import { requestContext } from '@/lib/request-context';
import { siteConfig } from '@/lib/site';
import '@/styles/globals.css';

/**
 * The root layout of the public site. The host and the language come from the
 * headers the middleware set, not from the path, because a reader's URL never
 * carries the host and carries the language only when it is not the default.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { site, locale } = await requestContext();
  const config = siteConfig(site);
  // The host's one-line description is in the catalogue, not in lib/site.ts,
  // so it reads in the language the visitor asked for.
  const t = await getTranslations({ locale, namespace: 'siteBlurb' });
  const blurb = t(site);
  return {
    title: { default: `${config.name} · ${blurb}`, template: `%s · ${config.name}` },
    description: blurb,
    applicationName: config.name,
    formatDetection: { telephone: false },
    other: { 'x-locale': locale },
  };
}

export default async function SitesLayout({ children }: { children: React.ReactNode }) {
  const { site, locale, script } = await requestContext();
  const messages = await getMessages();
  const meta = LOCALE_META[locale];
  const lang = locale === 'sr' && script === 'cir' ? 'sr-Cyrl-RS' : meta.htmlLang;

  return (
    <html lang={lang} dir={meta.dir} data-site={site} className={fontVariables}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
