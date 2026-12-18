import Link from 'next/link';
import { cn } from '@/lib/cn';

export interface TabItem {
  key: string;
  label: string;
  href: string;
  current?: boolean;
  /** How many things are behind it, where that is known. */
  count?: number;
}

/**
 * The one filter row on the site: the blog's categories, the catalogue's
 * kinds, the libraries' groups, the kinds in search.
 *
 * There used to be three patterns on one screen. The catalogue alone had a
 * segmented control, a row of underlined links and a row of filled green
 * pills, and the colours were inverted: the options a reader had not chosen
 * were green and the one they had was black. A reader cannot learn a rule
 * from that.
 *
 * The rule now: neutral pills, one marked, never filled with the brand
 * colour, which belongs to the primary action and to nothing else. Each is a
 * real address, so a filtered page can be linked to, opened in a new tab and
 * found again in the history, and none of this needs JavaScript.
 *
 * Up to eight options wrap onto a second line; beyond that the row scrolls
 * sideways with a fade at its edge, because nine pills in three rows is a
 * wall and a scroll with no fade does not look scrollable.
 */
export function TabsNav({
  items,
  label,
  className,
}: {
  items: TabItem[];
  label: string;
  className?: string;
}) {
  if (items.length <= 1) return null;
  const wraps = items.length <= 8;

  return (
    <nav
      aria-label={label}
      className={cn(
        wraps ? '' : 'relative -mx-4 overflow-x-auto px-4 [mask-image:var(--fade-end)]',
        className,
      )}
    >
      <ul
        className={cn(
          'm-0 flex list-none gap-2 p-0',
          wraps ? 'flex-wrap' : 'w-max min-w-full pb-1',
        )}
      >
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              aria-current={item.current ? 'page' : undefined}
              className={cn(
                // 48 px on a phone, where it is a target for a thumb.
                'inline-flex min-h-12 items-center gap-1.5 rounded-full border px-4 text-sm font-medium whitespace-nowrap no-underline transition-colors sm:min-h-10',
                item.current
                  ? 'border-accent bg-accent-soft text-ink'
                  : 'border-border-control bg-surface text-ink-body hover:border-accent hover:text-ink',
              )}
            >
              {item.label}
              {typeof item.count === 'number' ? (
                <span className="tabular-nums opacity-70">{item.count}</span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
