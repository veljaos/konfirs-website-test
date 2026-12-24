import * as React from 'react';
import { cn } from '@/lib/cn';
import { SectionLabel } from '@/components/brand/product-mark';

/**
 * The frame every section sits in. Vertical rhythm lives here, so sections
 * cannot drift apart from one another, and the anchor an editor types becomes
 * a real id a link can reach.
 *
 * Every section is `position: relative`, whatever its spacing: the hero's
 * gradient band is absolutely positioned and paints over a static sibling.
 */
/**
 * The vertical rhythm, in three sizes and one place.
 *
 * Two sections of the same kind used to sit differently on two pages,
 * because each component carried its own `py-` numbers. Now there are three
 * values and everything that is a band of the page uses one of them, whether
 * or not it goes through `Section`.
 *
 *   tight  a band that sits close to what is around it: a product strip
 *   normal everything else
 *   loose  a band that is meant to stand alone: a closing call to action
 */
export const RHYTHM = {
  tight: 'py-10 md:py-14',
  normal: 'py-14 md:py-24',
  loose: 'py-16 md:py-32',
} as const;

/** The one card a form stands in, in the middle of a short page. */
export const FORM_CARD =
  'border-border bg-surface mx-auto max-w-[44rem] rounded-[var(--radius-lg)] border p-6 shadow-[var(--shadow)] md:p-8';

export type Rhythm = keyof typeof RHYTHM;

export function Section({
  children,
  anchor,
  spacing = 'normal',
  tone = 'default',
  centred = false,
  className,
  as: Component = 'section',
}: {
  children: React.ReactNode;
  anchor?: string | null;
  spacing?: Rhythm | null;
  tone?: 'default' | 'sunken' | 'surface' | 'accent';
  /** The head of a short page: everything in it stands in the middle. */
  centred?: boolean;
  className?: string;
  as?: 'section' | 'div' | 'aside';
}) {
  const padding = RHYTHM[spacing ?? 'normal'];

  const tones = {
    default: '',
    sunken: 'bg-surface-sunken',
    /** A band of white between two light sections, marked by one pixel. */
    surface: 'bg-surface border-border border-y',
    accent: 'bg-accent text-accent-ink',
  }[tone];

  return (
    <Component id={anchor ?? undefined} className={cn('relative', padding, tones, className)}>
      <div className={cn('container-site', centred && 'centred')}>{children}</div>
    </Component>
  );
}

/**
 * Label, heading and intro, set once so every section reads the same.
 *
 * The label is sentence case in the accent colour, never an uppercase
 * eyebrow: the design system is explicit about that. The heading carries the
 * display tracking and its own line height, because a 44 px heading set at
 * the body's 1.6 falls apart.
 */
export function SectionHeading({
  eyebrow,
  heading,
  intro,
  level = 2,
  align = 'start',
  className,
  children,
}: {
  eyebrow?: string | null;
  heading?: React.ReactNode;
  intro?: React.ReactNode;
  level?: 1 | 2 | 3;
  align?: 'start' | 'center';
  className?: string;
  /** Anything that belongs under the intro: a button, a note. */
  children?: React.ReactNode;
}) {
  if (!heading && !intro && !eyebrow && !children) return null;
  const Heading = `h${level}` as 'h1' | 'h2' | 'h3';
  const sizes = {
    1: 'text-h1 [line-height:var(--leading-h1)]',
    2: 'text-h2 [line-height:var(--leading-h2)]',
    3: 'text-28 [line-height:var(--leading-h3)]',
  }[level];

  return (
    <div
      className={cn(
        'flex max-w-[44rem] flex-col gap-3',
        align === 'center' && 'centred mx-auto items-center',
        className,
      )}
    >
      {eyebrow ? <SectionLabel label={eyebrow} /> : null}
      {heading ? (
        <Heading className={cn(sizes, 'text-ink font-semibold')}>{heading}</Heading>
      ) : null}
      {intro ? (
        <p className="text-lead text-ink-body [line-height:var(--leading-lead)]">{intro}</p>
      ) : null}
      {children}
    </div>
  );
}

/** The one line under a section, in the muted ink: a caveat, a source. */
export function SectionNote({ children }: { children: React.ReactNode }) {
  return <p className="text-small text-ink-muted mt-8 max-w-[44rem]">{children}</p>;
}
