import * as React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import { InView } from '@/components/motion/in-view';

export interface HeroAction {
  label: string;
  href: string;
  /** Opens in a new tab: another product, not another page of this site. */
  external?: boolean;
  /** Name this click is counted under, for the aggregate counter. */
  event?: string;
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
  mediaFull = false,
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
  /**
   * Draw the picture under the text, across the whole column, instead of
   * beside it. For a picture that is the point rather than the decoration,
   * and that brings its own background: nothing is drawn around it.
   */
  mediaFull?: boolean;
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
        <div className={cn('flex', mediaFull ? 'flex-col gap-6' : 'flex-wrap items-center gap-12')}>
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
                    <HeroLink action={primary}>
                      {primary.label}
                      <span aria-hidden>→</span>
                    </HeroLink>
                  </Button>
                ) : null}
                {secondary ? (
                  <Button asChild size="hero" variant="secondary">
                    <HeroLink action={secondary}>{secondary.label}</HeroLink>
                  </Button>
                ) : null}
              </div>
            ) : null}
            {reassurance ? (
              <p className="text-small text-ink-muted max-w-[34rem]">{reassurance}</p>
            ) : null}
          </InView>

          {media ? (
            mediaFull ? (
              <div className="relative w-full min-w-0">{media}</div>
            ) : (
              <div className="relative min-w-0 flex-[1_1_440px]" aria-hidden>
                {media}
              </div>
            )
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** A hero button leaves the site only when it is marked as leaving it. */
function HeroLink({ action, children }: { action: HeroAction; children: React.ReactNode }) {
  if (action.external) {
    return (
      <a
        href={action.href}
        target="_blank"
        rel="noopener noreferrer"
        data-umami-event={action.event ?? undefined}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={action.href} data-umami-event={action.event ?? undefined}>
      {children}
    </Link>
  );
}
