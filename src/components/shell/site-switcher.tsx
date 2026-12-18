import { ALL_SITES, siteOrigin, type SiteKey } from '@/lib/site';

/**
 * One control for moving between the five hosts, in the same place on all of
 * them.
 *
 * Until now the only way across was the footer, and the header changes
 * completely between hosts: a reader who went from konfirs.com to the
 * Akademija had no way of knowing they were still inside the same company's
 * site, and no way back but the browser's own button.
 *
 * It is a `details` element and a list of links, like the language control
 * beside it: it opens with no JavaScript of ours, works on a phone, and each
 * option stays a real address that can be bookmarked or opened in a new tab.
 */
export function SiteSwitcher({
  current,
  label,
  mainSiteName,
}: {
  current: SiteKey;
  /** "Konfirs grupa", the accessible name of the control. */
  label: string;
  /** What the main host is called in a list of products: the service, not the brand. */
  mainSiteName: string;
}) {
  const nameOf = (key: SiteKey) =>
    key === 'www' ? mainSiteName : (ALL_SITES.find((site) => site.key === key)?.name ?? key);

  return (
    <details className="group relative">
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
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
        {/*
         * The accessible name is built from the words themselves rather than
         * from an aria-label, for the same reason as in the language menu: a
         * label that is not the text beside it is a name nobody can speak to.
         */}
        <span className="sr-only">{label}</span>
      </summary>

      <div className="border-border bg-surface absolute end-0 z-40 mt-1 min-w-56 rounded-[var(--radius-sm)] border p-1 shadow-[var(--shadow-card)]">
        <ul className="m-0 flex list-none flex-col p-0">
          {ALL_SITES.map((entry) => (
            <li key={entry.key}>
              <a
                href={siteOrigin(entry.key)}
                aria-current={entry.key === current ? 'true' : undefined}
                className="text-ink hover:bg-surface-sunken hover:text-accent-text block rounded-[var(--radius-sm)] px-3 py-2 text-sm no-underline aria-[current]:font-medium"
              >
                {nameOf(entry.key)}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
