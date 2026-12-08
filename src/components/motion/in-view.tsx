'use client';

import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * Adds `in-view` the first time the element is on screen, which is what the
 * animations in globals.css hang off. The element is in its finished state
 * until then, so a page with no JavaScript, a crawler, or a reader who has
 * asked for less motion all see exactly the same thing.
 *
 * The observer is attached from a ref callback rather than an effect, so it
 * starts watching the moment the node exists and stops when it goes away.
 */
export function InView({
  as: Component = 'div',
  className,
  children,
  threshold = 0.2,
  ...rest
}: {
  as?: React.ElementType;
  className?: string;
  children?: React.ReactNode;
  threshold?: number;
} & Omit<React.HTMLAttributes<HTMLElement>, 'className' | 'children'>) {
  const [seen, setSeen] = React.useState(false);

  const attach = React.useCallback(
    (node: HTMLElement | null) => {
      if (!node || seen) return;
      if (typeof IntersectionObserver === 'undefined') {
        setSeen(true);
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setSeen(true);
              observer.disconnect();
            }
          }
        },
        { threshold, rootMargin: '0px 0px -10% 0px' },
      );
      observer.observe(node);
      return () => {
        observer.disconnect();
      };
    },
    [seen, threshold],
  );

  return (
    <Component ref={attach} className={cn(className, seen && 'in-view')} {...rest}>
      {children}
    </Component>
  );
}
