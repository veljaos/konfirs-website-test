import type { LanguageOption } from '@/lib/i18n/available';

/**
 * One control for the language, in the header of every host: Srpski
 * (latinica), Српски (ћирилица), English, and whatever comes later.
 *
 * It is a `details` element and a list of links, so it opens and closes with
 * no JavaScript of ours, works on a phone, and each option is still a real
 * address a reader can bookmark or open in a new tab. The old pair of script
 * links in the footer is gone: one list that grows is better than two
 * controls that do not.
 *
 * Only the languages this page exists in are in the list, and the list is
 * not drawn at all when there is nothing to choose: see
 * `src/lib/i18n/available.ts`.
 */
export function LanguageMenu({
  options,
  label,
  className,
}: {
  options: LanguageOption[];
  label: string;
  className?: string;
}) {
  if (options.length < 2) return null;
  const current = options.find((option) => option.current) ?? options[0];
  if (!current) return null;

  return (
    <details className={`group relative ${className ?? ''}`}>
      <summary
        className="tap text-ink hover:text-accent-text flex cursor-pointer list-none items-center gap-1 rounded-[var(--radius-sm)] px-2 py-1 text-sm whitespace-nowrap"
        title={label}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18" />
        </svg>
        {/*
         * The globe and the code, at every width.
         *
         * It used to spell the language out below `lg`, which is where
         * there is least room: at 390 px "Srpski" beside the mark and the
         * menu button pushed the Akademija's lockup until it was cut off.
         * The globe says what the control is and the code says which
         * language; the name itself is in the menu.
         *
         * The accessible name is built from these words rather than from an
         * `aria-label`, which is the only way it cannot drift from them: a
         * label saying "Jezik: Srpski" beside a button reading "SR" is a
         * name nobody can speak to, and axe is right to refuse it. So the
         * word "Jezik" is here, unseen, and beside the short code the
         * language's own name is too.
         */}
        <span className="sr-only">{label}: </span>
        <span>
          {current.code}
          <span className="sr-only"> {current.short}</span>
        </span>
      </summary>

      <ul className="border-border bg-surface absolute end-0 z-40 mt-2 min-w-48 list-none rounded-[var(--radius)] border p-1 shadow-lg">
        {options.map((option) => (
          <li key={option.key}>
            <a
              href={option.href}
              hrefLang={option.hrefLang}
              lang={option.hrefLang}
              aria-current={option.current ? 'true' : undefined}
              className={`block rounded-[var(--radius-sm)] px-3 py-2 text-sm no-underline ${
                option.current
                  ? 'bg-surface-sunken text-ink font-semibold'
                  : 'text-ink-body hover:bg-surface-sunken hover:text-ink'
              }`}
            >
              {option.label}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
