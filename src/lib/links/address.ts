import { LOCALES } from '@/lib/i18n/locales';

/**
 * An address reduced to the page it names.
 *
 * The language, the query and the anchor all come off, because the
 * question a link check asks is only whether that page is there:
 * `/en/recnik/pdv-prag`, `/recnik/pdv-prag?pismo=cir` and
 * `/recnik/pdv-prag#primer` are one page asked for three ways.
 *
 * It lives apart from the rest of the link checking because it is the
 * piece worth testing on its own, and the rest of that file reaches for
 * the database the moment it is loaded.
 */
export function bare(href: string): string {
  const withoutHash = href.split('#')[0] ?? '';
  const withoutQuery = withoutHash.split('?')[0] ?? '';
  const withoutLocale = withoutQuery.replace(
    new RegExp(`^/(${[...LOCALES, 'sr-Cyrl'].join('|')})(?=/|$)`),
    '',
  );
  const trimmed = withoutLocale.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}
