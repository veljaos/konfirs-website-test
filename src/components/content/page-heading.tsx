import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * The `h1` of a page the application renders itself.
 *
 * A page built from blocks gets its heading from `SectionHeading`, which
 * sizes it; a page written in code has no such thing, and a bare `h1` is only
 * as big as body text, because the stylesheet sets the family and the weight
 * of headings but leaves their size to the page. Six pages were shipped that
 * way before this existed. The size lives here now, once, and a test refuses
 * an `h1` that does not go through it.
 */
export function PageHeading({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <h1 className={cn('text-4xl md:text-5xl', className)}>{children}</h1>;
}
