import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { LOCALE_META } from '@/lib/i18n/locales';
import { requestContext } from '@/lib/request-context';
import { withoutNotes } from '@/lib/blocks/placeholders';
import { verificationCodes } from '@/lib/seo/firm';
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
        { url: '/favicon.ico', sizes: '48x48' },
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
      apple: '/apple-touch-icon.png',
    },
    manifest: '/manifest.webmanifest',
    verification: await verificationCodes(),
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
         * Each page asks for the font files its own first screen needs, and
         * for no others. The rest are still described in fonts.css and are
         * fetched by the browser if a character needs them, which is what
         * the unicode ranges are for.
         *
         * Outfit is on every page: it sets Latin everywhere, and even a
         * Cyrillic page carries Latin in the brand names and the addresses.
         *
         * On a Cyrillic page the body text itself is Onest, so its Cyrillic
         * file is as urgent as Outfit. On a Latin page it is not fetched at
         * all.
         *
         * Space Grotesk sets the Liro headings, and has no Cyrillic: a
         * Cyrillic heading there falls to Onest through the stack, so the
         * file is preloaded on Liro's Latin pages only.
         */}
        <link
          rel="preload"
          href="/fonts/outfit-variable.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        {script === 'cir' ? (
          <link
            rel="preload"
            href="/fonts/onest-cyrillic.woff2"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        ) : null}
        {site === 'liro' && script !== 'cir' ? (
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
        <NextIntlClientProvider locale={locale} messages={withoutNotes(messages)}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
