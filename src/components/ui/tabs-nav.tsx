import Link from 'next/link';
import { cn } from '@/lib/cn';

export interface TabItem {
  key: string;
  label: string;
  href: string;
  current?: boolean;
}

/**
 * A row of tabs that are links, not state.
 *
 * Every one of them is a real address, so a category can be linked to,
 * opened in a new tab and found again in the history. There is no client
 * component here: the only thing a tab does is go somewhere.
 *
 * It scrolls sideways on a phone rather than wrapping into four rows, with
 * the current one in view because it is rendered first in the markup where
 * it can be.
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

  return (
    <nav aria-label={label} className={cn('-mx-4 overflow-x-auto px-4', className)}>
      <ul className="flex w-max min-w-full gap-1 pb-1">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              aria-current={item.current ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-10 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors',
                item.current
                  ? 'bg-accent text-accent-ink'
                  : 'text-ink-body hover:bg-surface-sunken hover:text-ink',
              )}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
