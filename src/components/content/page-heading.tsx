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
 *
 * Two sizes. `page` is for a page somebody arrives at from outside, where the
 * heading is the first thing on the screen and carries the weight of the
 * page. `app` is for a screen inside the account, which somebody comes back
 * to with a job in mind: a hero-sized title there pushes the thing they came
 * for below the fold and reads as shouting.
 */
export function PageHeading({
  children,
  className,
  size = 'page',
}: {
  children: React.ReactNode;
  className?: string;
  size?: 'page' | 'app';
}) {
  const sizes = { page: 'text-4xl md:text-5xl', app: 'font-heading text-2xl' } as const;
  return <h1 className={cn(sizes[size], className)}>{children}</h1>;
}
