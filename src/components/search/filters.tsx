import Link from 'next/link';
import { cn } from '@/lib/cn';

/**
 * The type filter, as counted pills.
 *
 * Same pattern as every other filter row on the site: plain links, the
 * current one marked, each carrying its count so that a reader can see
 * before clicking whether there is anything behind it. A kind with nothing
 * in it is not shown at all, which is better than a pill that leads to an
 * empty page.
 */
export function SearchFilters({
  counts,
  current,
  href,
  labels,
  allLabel,
  total,
}: {
  counts: Record<string, number>;
  current?: string;
  /** The address for one filter value, or for none. */
  href: (kind?: string) => string;
  labels: (kind: string) => string;
  allLabel: string;
  total: number;
}) {
  const kinds = Object.entries(counts)
    .filter(([, count]) => count > 0)
    .sort((one, two) => two[1] - one[1]);
  if (kinds.length < 2) return null;

  const pill = (active: boolean) =>
    cn(
      'inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors',
      active
        ? 'border-accent bg-accent text-accent-ink'
        : 'border-border-control bg-surface text-ink-body hover:border-accent',
    );

  return (
    <nav aria-label={allLabel} className="mt-6 flex flex-wrap gap-2">
      <Link href={href()} className={pill(!current)} aria-current={current ? undefined : 'page'}>
        {allLabel}
        <span className="tabular-nums opacity-70">{total}</span>
      </Link>
      {kinds.map(([kind, count]) => (
        <Link
          key={kind}
          href={href(kind)}
          className={pill(current === kind)}
          aria-current={current === kind ? 'page' : undefined}
        >
          {labels(kind)}
          <span className="tabular-nums opacity-70">{count}</span>
        </Link>
      ))}
    </nav>
  );
}
