import { getRequestConfig } from 'next-intl/server';
import { headers } from 'next/headers';
import { DEFAULT_LOCALE, isLocale, type Locale } from './locales';
import { LOCALE_HEADER, SCRIPT_HEADER, normaliseScript, scriptApplies } from './script';
import { latinToCyrillic } from './transliterate';

type Catalogue = { [key: string]: string | Catalogue };

function convertCatalogue(messages: Catalogue): Catalogue {
  const out: Catalogue = {};
  for (const [key, value] of Object.entries(messages)) {
    out[key] = typeof value === 'string' ? latinToCyrillic(value) : convertCatalogue(value);
  }
  return out;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const headerList = await headers();
  const fromHeader = headerList.get(LOCALE_HEADER) ?? undefined;
  const locale: Locale = isLocale(requested)
    ? requested
    : isLocale(fromHeader)
      ? fromHeader
      : DEFAULT_LOCALE;

  const script = normaliseScript(headerList.get(SCRIPT_HEADER));
  const loaded = (await import(`../../../messages/${locale}.json`)).default as Catalogue;
  const messages = scriptApplies(locale, script) ? convertCatalogue(loaded) : loaded;

  return {
    locale,
    messages,
    timeZone: 'Europe/Belgrade',
    now: new Date(),
  };
});
