import * as React from 'react';
import { cn } from '@/lib/cn';
import { Action } from '@/components/sections/action';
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
  centred = false,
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
  /** A short page has its text in the middle, unless a picture stands beside it. */
  centred?: boolean;
  className?: string;
}) {
  const middle = centred && !media;
  return (
    <section
      className={cn('relative isolate overflow-hidden', className)}
      style={{ '--band-height': `${bandHeight}px` } as React.CSSProperties}
    >
      <div className="gradient-band" aria-hidden />
      {/* A hero with nothing beside the text is shorter underneath it: the
          picture is what made the band tall, and without one the band was
          pushing the first section of the page off a 900 px screen. */}
      <div
        className={cn(
          'container-site relative pt-10 pb-14 md:pt-14',
          media ? 'md:pb-24' : 'md:pb-16',
        )}
      >
        <div className="flex flex-wrap items-center gap-12">
          {/*
           * No reveal animation here. Everything in the hero is above the
           * fold on every screen, and a reveal above the fold means the
           * first thing a reader sees is the page starting from nothing: the
           * server sends the finished state, hydration adds `in-view`, and
           * the animation then plays backwards from transparent. Below the
           * fold a reveal is a reveal; here it is a flicker.
           */}
          <div
            className={cn(
              'flex min-w-0 flex-[1_1_520px] flex-col gap-6',
              middle && 'centred items-center',
            )}
          >
            {label ? <SectionLabel label={label} /> : null}
            <h1 className="text-display text-ink font-semibold [letter-spacing:var(--tracking-display)] [line-height:var(--leading-display)]">
              {heading}
            </h1>
            {lead ? (
              <p className={cn('text-lead text-ink-body', !middle && 'max-w-[34rem]')}>{lead}</p>
            ) : null}
            {primary || secondary ? (
              /*
               * On a phone the pair stacks, and a stacked pair is two full
               * width buttons: a half width button under a full width one
               * reads as a lesser thing, and the secondary action is not
               * lesser, it is different. From `sm` they sit side by side at
               * their own widths.
               */
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap [&>*]:w-full sm:[&>*]:w-auto">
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
          </div>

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
