'use client';

import * as React from 'react';

/**
 * A figure that changes, counted up to its new value.
 *
 * A calculator's headline number used to swap from one amount to another
 * between two renders, which reads as a glitch rather than as an answer. It
 * now runs from the old value to the new one over 200 ms, in tabular
 * figures so nothing shifts sideways while it does.
 *
 * The animation is cosmetic and the number is the point, so: the text is the
 * formatted value from the first paint (the server renders the same string),
 * `prefers-reduced-motion` skips straight to it, and a reader on a screen
 * reader hears the final value, never the count.
 */
export function Figure({
  value,
  format,
  className,
}: {
  value: number;
  /** How the number is written: the calculator's own money or percent. */
  format: (value: number) => string;
  className?: string;
}) {
  const [shown, setShown] = React.useState(value);
  const from = React.useRef(value);

  React.useEffect(() => {
    const target = value;
    const start = from.current;
    from.current = target;
    if (start === target) return;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      // Still in a frame rather than in the effect's body: the value lands
      // in one step instead of a hundred, and React is not asked to render
      // again while it is still rendering.
      const jump = requestAnimationFrame(() => {
        setShown(target);
      });
      return () => {
        cancelAnimationFrame(jump);
      };
    }

    const began = performance.now();
    const span = 200;
    let frame = 0;
    const step = (at: number) => {
      const part = Math.min(1, (at - began) / span);
      // Ease out: fast at the start, settling at the end, like every other
      // micro-interaction on the site.
      const eased = 1 - (1 - part) ** 3;
      setShown(start + (target - start) * eased);
      if (part < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span className={className} data-numeric aria-label={format(value)}>
      <span aria-hidden>{format(shown)}</span>
    </span>
  );
}
