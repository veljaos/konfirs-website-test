import { cn } from '@/lib/cn';

/**
 * The shape of something that is still loading.
 *
 * Not a spinner: a spinner says "wait" and nothing else, while a shape says
 * what is coming and keeps the page from jumping when it arrives. So every
 * skeleton here is the real card with its text taken out, at the real sizes,
 * in the real grid.
 *
 * It waits about 300 ms before it appears. A page that loads in 80 ms would
 * otherwise flash a grey card on the way, which reads as a glitch rather
 * than as loading, and is the usual reason skeletons feel worse than
 * nothing. The delay is a CSS animation, so it costs no JavaScript and
 * happens even before the page is interactive.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('skeleton block rounded-[var(--radius-sm)]', className)} />
  );
}

/**
 * The frame every skeleton sits in: it says what is loading, once, for a
 * screen reader, and holds the 300 ms delay.
 */
export function SkeletonArea({
  label,
  className,
  children,
}: {
  /** "Učitavamo obuke", read out instead of a screenful of empty boxes. */
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div role="status" aria-live="polite" className={cn('skeleton-delay', className)}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** A grid of cards: the catalogue, the blog, the programs, the libraries. */
export function CardGridSkeleton({
  label,
  count = 6,
  columns = 3,
}: {
  label: string;
  count?: number;
  columns?: 2 | 3;
}) {
  return (
    <SkeletonArea label={label}>
      <ul className={cn('grid gap-6 md:grid-cols-2', columns === 3 ? 'xl:grid-cols-3' : undefined)}>
        {Array.from({ length: count }, (_, index) => (
          <li
            key={index}
            className="border-border bg-surface depth-rest flex flex-col gap-3 rounded-[var(--radius-lg)] border p-6"
          >
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="mt-3 h-4 w-32" />
          </li>
        ))}
      </ul>
    </SkeletonArea>
  );
}

/** A list of rows: search results, seats, documents, payments. */
export function RowListSkeleton({ label, count = 5 }: { label: string; count?: number }) {
  return (
    <SkeletonArea label={label}>
      <ul className="border-border flex flex-col border-t">
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className="border-border flex flex-col gap-2 border-b py-4">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
          </li>
        ))}
      </ul>
    </SkeletonArea>
  );
}

/** The two columns of a calculator, while its figures for the year load. */
export function CalculatorSkeleton({ label }: { label: string }) {
  return (
    <SkeletonArea label={label}>
      <Skeleton className="h-4 w-48" />
      <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="flex flex-col gap-5">
          <Skeleton className="h-11 w-full rounded-full" />
          <Skeleton className="h-13 w-full" />
          <Skeleton className="h-13 w-full" />
        </div>
        <div className="border-border bg-surface depth-rest rounded-[var(--radius-lg)] border p-5">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="mt-4 h-12 w-2/3" />
          <Skeleton className="mt-6 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-5/6" />
          <Skeleton className="mt-2 h-4 w-4/6" />
        </div>
      </div>
    </SkeletonArea>
  );
}

/** The account overview: the cards that need doing, then the counts. */
export function PanelsSkeleton({ label }: { label: string }) {
  return (
    <SkeletonArea label={label}>
      <Skeleton className="h-8 w-40" />
      <div className="mt-8 flex flex-col gap-3">
        <Skeleton className="h-24 w-full rounded-[var(--radius-lg)]" />
        <Skeleton className="h-24 w-full rounded-[var(--radius-lg)]" />
      </div>
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-32 w-full rounded-[var(--radius-lg)]" />
        ))}
      </div>
    </SkeletonArea>
  );
}
