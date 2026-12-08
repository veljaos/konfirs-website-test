import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * The frame every section sits in. Vertical rhythm lives here, so sections
 * cannot drift apart from one another, and the anchor an editor types becomes
 * a real id a link can reach.
 */
export function Section({
  children,
  anchor,
  spacing = 'normal',
  tone = 'default',
  className,
  as: Component = 'section',
}: {
  children: React.ReactNode;
  anchor?: string | null;
  spacing?: 'normal' | 'tight' | 'loose' | null;
  tone?: 'default' | 'sunken' | 'accent';
  className?: string;
  as?: 'section' | 'div' | 'aside';
}) {
  const padding = {
    tight: 'py-8 md:py-12',
    normal: 'py-12 md:py-16',
    loose: 'py-16 md:py-24',
  }[spacing ?? 'normal'];

  const tones = {
    default: '',
    sunken: 'bg-surface-sunken',
    accent: 'bg-accent text-accent-ink',
  }[tone];

  return (
    <Component id={anchor ?? undefined} className={cn(padding, tones, className)}>
      <div className="container-site">{children}</div>
    </Component>
  );
}

/** Eyebrow, heading and intro, set once so every section reads the same. */
export function SectionHeading({
  eyebrow,
  heading,
  intro,
  level = 2,
  align = 'start',
  className,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  level?: 1 | 2 | 3;
  align?: 'start' | 'center';
  className?: string;
}) {
  if (!heading && !intro && !eyebrow) return null;
  const Heading = `h${level}` as 'h1' | 'h2' | 'h3';
  const sizes = {
    1: 'text-4xl md:text-5xl',
    2: 'text-2xl md:text-3xl',
    3: 'text-xl md:text-2xl',
  }[level];

  return (
    <div
      className={cn(
        'measure',
        align === 'center' && 'mx-auto text-center',
        heading || intro ? 'mb-8 md:mb-12' : '',
        className,
      )}
    >
      {eyebrow ? (
        <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-accent">{eyebrow}</p>
      ) : null}
      {heading ? <Heading className={sizes}>{heading}</Heading> : null}
      {intro ? <p className="mt-4 text-lg text-ink-body">{intro}</p> : null}
    </div>
  );
}
