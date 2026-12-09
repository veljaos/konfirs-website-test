import * as React from 'react';
import { cn } from '@/lib/cn';
import { Action } from '@/components/sections/action';
import { InView } from '@/components/motion/in-view';
import { SectionLabel } from '@/components/brand/product-mark';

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
  mediaDecorative = true,
  bandHeight = 760,
  className,
}: {
  label?: string | null;
  heading: React.ReactNode;
  lead?: React.ReactNode;
  primary?: HeroAction;
  secondary?: HeroAction;
  reassurance?: React.ReactNode;
  /** The composition on the right, beside the text. */
  media?: React.ReactNode;
  /**
   * Most hero compositions say nothing a reader would miss, so they are
   * hidden from a screen reader. A picture that is the point carries its own
   * alt text and must not be hidden.
   */
  mediaDecorative?: boolean;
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
            {label ? <SectionLabel label={label} /> : null}
            <h1 className="text-display text-ink font-semibold [letter-spacing:var(--tracking-display)] [line-height:var(--leading-display)]">
              {heading}
            </h1>
            {lead ? <p className="text-lead text-ink-body max-w-[34rem]">{lead}</p> : null}
            {primary || secondary ? (
              <div className="flex flex-wrap gap-3">
                {/*
                 * Both actions go through `Action`, which is the one component
                 * that knows how a call to action is drawn. The hero used to
                 * wrap its own link component in `Button asChild`, and Radix's
                 * Slot hands the classes to the child element: a component of
                 * ours that does not pass them on drops them, so both buttons
                 * rendered as bare text links.
                 */}
                <Action cta={primary} variant="primary" size="hero" />
                <Action cta={secondary} variant="secondary" size="hero" arrow={false} />
              </div>
            ) : null}
            {reassurance ? (
              <p className="text-small text-ink-muted max-w-[34rem]">{reassurance}</p>
            ) : null}
          </InView>

          {media ? (
            <div
              className="relative min-w-0 flex-[1_1_440px]"
              {...(mediaDecorative ? { 'aria-hidden': true } : {})}
            >
              {media}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
