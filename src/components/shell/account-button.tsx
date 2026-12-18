import { localePath } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/locales';

/**
 * The same account button, with the same initials, on every host.
 *
 * Konfirs has one account and five hosts. Before this the header said
 * "Prijava" on one and "Moje obuke" on another, with nothing in common, so
 * nothing said it was one account. Two letters in a circle do, and they are
 * the same two letters everywhere.
 *
 * Liro Business Apps has its own account, inside the application, so this is
 * never drawn there: see SiteShell.
 */
export function AccountButton({
  name,
  email,
  href,
  locale,
  label,
}: {
  name: string | null;
  email: string;
  /** Where it goes: the account overview, or the trainings on the Akademija. */
  href: string;
  locale: Locale;
  /** "Moj nalog", for the accessible name. */
  label: string;
}) {
  return (
    <a
      href={localePath(href, locale)}
      className="border-border-control bg-surface text-ink hover:border-accent hover:text-accent-text inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold no-underline"
    >
      <span aria-hidden>{initialsOf(name, email)}</span>
      <span className="sr-only">{label}</span>
    </a>
  );
}

/**
 * Two letters: the first of each of the first two words of the name, or the
 * first two letters of the address when there is no name.
 */
export function initialsOf(name: string | null | undefined, email: string): string {
  const words = (name ?? '')
    .split(/\s+/)
    .map((word) => word.trim())
    .filter(Boolean);
  if (words.length >= 2) return `${first(words[0])}${first(words[1])}`;
  if (words.length === 1 && words[0]) return words[0].slice(0, 2).toUpperCase();
  return email.slice(0, 2).toUpperCase();
}

function first(word: string | undefined): string {
  return (word ?? '').slice(0, 1).toUpperCase();
}
