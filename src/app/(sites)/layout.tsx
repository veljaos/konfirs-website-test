import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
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
    // The symbol alone, never the wordmark, in a square space. The symbol is
    // one colour, so it follows the host's own theme: black where the site
    // is light, white where it is dark, which is also what the browser
    // chrome around the tab is.
    icons: {
      icon: [
        {
          url:
            site === 'liro'
              ? '/brand/liro-icon.svg'
              : config.theme === 'konfirs'
                ? '/brand/konfirs-symbol-black.svg'
                : '/brand/konfirs-symbol-white.svg',
          type: 'image/svg+xml',
        },
      ],
    },
    other: { 'x-locale': locale },
  };
}

export default async function SitesLayout({ children }: { children: React.ReactNode }) {
  const { site, locale, script } = await requestContext();
  const messages = await getMessages();
  const meta = LOCALE_META[locale];
  const lang = locale === 'sr' && script === 'cir' ? 'sr-Cyrl-RS' : meta.htmlLang;

  return (
    <html lang={lang} dir={meta.dir} data-site={site} data-theme={siteConfig(site).theme}>
      <head>
        {/*
         * The one font file the first screen cannot do without. Everything
         * else -- Onest for Cyrillic, Space Grotesk for Liro headings -- is
         * fetched only if the page needs it, which is what the unicode
         * ranges are for.
         */}
        <link
          rel="preload"
          href="/fonts/outfit-variable.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        {site === 'liro' ? (
          <link
            rel="preload"
            href="/fonts/space-grotesk-latin.woff2"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        ) : null}
      </head>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
