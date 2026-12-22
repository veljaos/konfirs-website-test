'use client';

import * as React from 'react';

/**
 * A number that counts up to itself, once, when it comes into view.
 *
 * The finished number is in the markup from the start, so it is there for a
 * crawler, without JavaScript and for a reader who asked for less motion.
 * It is hidden from nobody: the count is drawn for the eye only, and the
 * number beside it is what is read out.
 */
export function CountUp({
  value,
  locale,
  duration = 800,
}: {
  value: number;
  locale: string;
  duration?: number;
}) {
  const [shown, setShown] = React.useState(value);
  const place = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const node = place.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const began = performance.now();
        const step = (at: number) => {
          const part = Math.min(1, Math.max(0, (at - began) / duration));
          setShown(part < 1 ? Math.round(value * (1 - (1 - part) ** 3)) : value);
          if (part < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, duration]);

  const write = (number: number) => number.toLocaleString(locale);

  return (
    <span ref={place} className="relative inline-block">
      {/* Holds the width, so nothing beside it moves while it counts. */}
      <span className={shown === value ? undefined : 'opacity-0'}>{write(value)}</span>
      {shown === value ? null : (
        <span aria-hidden className="absolute inset-y-0 left-0">
          {write(shown)}
        </span>
      )}
    </span>
  );
}
