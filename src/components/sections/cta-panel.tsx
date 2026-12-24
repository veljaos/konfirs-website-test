import * as React from 'react';
import { InView } from '@/components/motion/in-view';
import { Action } from './action';
import type { LinkLike } from './types';
import { RHYTHM } from './section';
import { cn } from '@/lib/cn';

/**
 * The closing panel: the gradient once more, in a rounded box, with one
 * action. At most one gradient per screen, so a page that opens with the
 * hero band closes with this and has nothing of the sort in between.
 *
 * Everything in it is centred, on every page.
 */
export function CtaPanel({
  heading,
  lead,
  cta,
  anchor,
}: {
  heading: string;
  lead?: string | null;
  cta?: LinkLike | null;
  anchor?: string | null;
}) {
  return (
    <section id={anchor ?? undefined} className={cn('relative', RHYTHM.loose)}>
      <div className="container-site">
        <InView className="gradient-panel centred flex flex-col items-center gap-8 p-8 md:p-16">
          <div className="flex min-w-0 max-w-[44rem] flex-col items-center gap-3">
            <h2 className="text-h2 text-ink font-semibold [letter-spacing:var(--tracking-heading)] [line-height:var(--leading-h2)]">
              {heading}
            </h2>
            {lead ? <p className="text-lead text-ink-body">{lead}</p> : null}
          </div>
          {/*
           * The primary action is the brand's own colour here as it is
           * everywhere else. It used to be black, which made the one button
           * at the end of every page the one button on the site that was not
           * green: a reader learns a colour means "this is the thing to
           * press", and three pages later it did not.
           */}
          <Action cta={cta} size="hero" />
        </InView>
      </div>
    </section>
  );
}
