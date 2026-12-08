import * as React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import { InView } from '@/components/motion/in-view';

export interface HeroAction {
  label: string;
  href: string;
}

/**
 * The top of a home page: the moving Konfirs gradient in a skewed band, with
 * the question the visitor came with answered in the heading.
 *
 * In order: label, display heading, lead, a primary and a secondary button,
 * one line of reassurance. The band is absolutely positioned inside this
 * section, so every section after it is `position: relative` (`.section`
 * sets that) or the band paints over it.
 */
export function HeroBand({
  label,
  heading,
  lead,
  primary,
  secondary,
  reassurance,
  media,
  bandHeight = 760,
  className,
}: {
  label?: string | null;
  heading: React.ReactNode;
  lead?: React.ReactNode;
  primary?: HeroAction;
  secondary?: HeroAction;
  reassurance?: React.ReactNode;
  /** The composition on the right. Decorative: it carries no information. */
  media?: React.ReactNode;
  bandHeight?: number;
  className?: string;
}) {
  return (
    <section
      className={cn('relative isolate overflow-hidden', className)}
      style={{ '--band-height': `${bandHeight}px` } as React.CSSProperties}
    >
      <div className="gradient-band" aria-hidden />
      <div className="container-site relative pt-10 pb-16 md:pt-14 md:pb-24">
        <div className="flex flex-wrap items-center gap-12">
          <InView className="motion-section flex min-w-0 flex-[1_1_520px] flex-col gap-6">
            {label ? <span className="label">{label}</span> : null}
            <h1 className="text-display text-ink font-semibold [letter-spacing:var(--tracking-display)] [line-height:var(--leading-display)]">
              {heading}
            </h1>
            {lead ? <p className="text-lead text-ink-body max-w-[34rem]">{lead}</p> : null}
            {primary || secondary ? (
              <div className="flex flex-wrap gap-3">
                {primary ? (
                  <Button asChild size="hero" variant="primary">
                    <Link href={primary.href}>
                      {primary.label}
                      <span aria-hidden>→</span>
                    </Link>
                  </Button>
                ) : null}
                {secondary ? (
                  <Button asChild size="hero" variant="secondary">
                    <Link href={secondary.href}>{secondary.label}</Link>
                  </Button>
                ) : null}
              </div>
            ) : null}
            {reassurance ? (
              <p className="text-small text-ink-muted max-w-[34rem]">{reassurance}</p>
            ) : null}
          </InView>

          {media ? (
            <div className="relative min-w-0 flex-[1_1_440px]" aria-hidden>
              {media}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
