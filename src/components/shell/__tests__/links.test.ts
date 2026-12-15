import { describe, expect, it } from 'vitest';
import { localePath } from '@/lib/i18n/paths';

/**
 * A link written once in the admin, read in three languages.
 *
 * The navigation, the footer and the header's own button are rows in
 * Admin → Settings. They are written as Serbian paths, because that is the
 * default language, and the shell has to carry the reader's language on
 * them. Without that an English reader clicking "Accounting" lands on the
 * Serbian page, which is exactly what happened the first day the English
 * words were filled in.
 */

const inThisLanguage = (href: string, locale: 'sr' | 'en'): string =>
  href.startsWith('/') ? localePath(href, locale) : href;

describe('a link from the admin', () => {
  it('keeps the Serbian path in Serbian', () => {
    expect(inThisLanguage('/racunovodstvo', 'sr')).toBe('/racunovodstvo');
  });

  it('carries the language into English', () => {
    expect(inThisLanguage('/racunovodstvo', 'en')).toBe('/en/racunovodstvo');
  });

  it('leaves another host alone', () => {
    expect(inThisLanguage('https://liro.konfirs.com', 'en')).toBe('https://liro.konfirs.com');
    expect(inThisLanguage('https://konfirs.com/racunovodstvo', 'en')).toBe(
      'https://konfirs.com/racunovodstvo',
    );
  });

  it('keeps an anchor on the home page', () => {
    expect(inThisLanguage('/#prijava', 'en')).toBe('/en/#prijava');
  });
});
