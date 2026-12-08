import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * Join class names and let a later utility win over an earlier one.
 *
 * The type scale is the design system's, not Tailwind's, so tailwind-merge
 * is told its names. Without that it cannot tell `text-small` (a size) from
 * `text-ink-body` (a colour), treats them as the same thing, and silently
 * drops one, which is how a primary button lost its white label once.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: [
            'caption',
            'small',
            'label',
            'body',
            'lead',
            'h3',
            '28',
            'h2',
            'h1',
            'display',
            'stat',
            'amount',
          ],
        },
      ],
      'font-family': [{ font: ['heading', 'body', 'liro'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
