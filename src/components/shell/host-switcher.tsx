import { ChevronDown } from 'lucide-react';
import { ALL_SITES, siteOrigin, type SiteKey } from '@/lib/site';

/**
 * Text links to the other hosts, opened by a summary element so it works with
 * JavaScript switched off. Not a mega menu: five lines and one sentence.
 */
export function HostSwitcher({
  current,
  label,
  hint,
  youAreHere,
  blurbOf,
}: {
  current: SiteKey;
  label: string;
  hint: string;
  youAreHere: string;
  /** One sentence per host, from the catalogue, so Cyrillic works. */
  blurbOf: (site: SiteKey) => string;
}) {
  return (
    <details className="group relative">
      <summary className="tap flex cursor-pointer list-none items-center gap-1 whitespace-nowrap px-2 text-sm text-ink-body hover:text-ink [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="absolute end-0 z-50 mt-2 w-80 rounded-[var(--radius)] border border-border bg-surface p-2 shadow-[var(--shadow)]">
        <p className="px-3 py-2 text-xs text-ink-body">{hint}</p>
        <ul className="flex flex-col">
          {ALL_SITES.map((site) => (
            <li key={site.key}>
              <a
                href={siteOrigin(site.key)}
                className="flex flex-col gap-0.5 rounded-[var(--radius-sm)] px-3 py-2 hover:bg-surface-sunken"
                aria-current={site.key === current ? 'true' : undefined}
              >
                <span className="text-sm font-medium">
                  {site.name}
                  {site.key === current ? (
                    <span className="ms-2 text-xs text-ink-body">{youAreHere}</span>
                  ) : null}
                </span>
                <span className="text-xs text-ink-body">{blurbOf(site.key)}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
