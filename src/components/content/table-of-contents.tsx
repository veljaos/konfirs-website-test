import type { TocEntry } from '@/lib/blog/toc';
import { cn } from '@/lib/cn';

/**
 * The contents of a long article. Plain links, no script: a reader who wants
 * to jump to a section should not have to wait for a bundle to load, and the
 * browser's own "back" returns them to where they were.
 */
export function TableOfContents({
  entries,
  label,
  className,
}: {
  entries: TocEntry[];
  label: string;
  className?: string;
}) {
  if (entries.length < 3) return null;

  return (
    <nav
      aria-labelledby="sadrzaj-naslov"
      className={cn(
        'rounded-[var(--radius-lg)] border border-border bg-surface p-5 text-sm',
        className,
      )}
    >
      <p id="sadrzaj-naslov" className="mb-3 font-semibold uppercase tracking-wide text-ink-body">
        {label}
      </p>
      <ol className="space-y-2">
        {entries.map((entry) => (
          <li key={entry.id} className={entry.level === 3 ? 'ps-4' : undefined}>
            <a href={`#${entry.id}`} className="hover:text-accent-text hover:underline">
              {entry.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
