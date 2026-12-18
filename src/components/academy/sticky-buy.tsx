'use client';

import * as React from 'react';

/**
 * The price and the button, following a reader down a phone.
 *
 * It appears only once the real one has scrolled off the screen, which is
 * the point: two of the same button on one screen is a question about
 * which one to press. An `IntersectionObserver` on the inline block says
 * when that has happened, so nothing is measured on every scroll event.
 *
 * It is not rendered at all on a desktop, where the column on the right is
 * sticky and never leaves.
 */
export function StickyBuy({
  watch,
  price,
  children,
}: {
  /** The id of the inline block this stands in for. */
  watch: string;
  price: React.ReactNode;
  children: React.ReactNode;
}) {
  const [show, setShow] = React.useState(false);

  React.useEffect(() => {
    const target = document.getElementById(watch);
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShow(!(entry?.isIntersecting ?? true));
      },
      { rootMargin: '-80px 0px 0px 0px' },
    );
    observer.observe(target);
    return () => {
      observer.disconnect();
    };
  }, [watch]);

  if (!show) return null;

  return (
    <div
      className="border-border bg-surface fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] lg:hidden"
      style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
    >
      <div className="min-w-0">{price}</div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
