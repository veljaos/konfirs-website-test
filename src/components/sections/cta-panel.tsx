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
        <InView className="gradient-panel flex flex-wrap items-center justify-between gap-8 p-8 md:p-16">
          <div className="flex max-w-[37rem] min-w-0 flex-col gap-3">
            <h2 className="text-h2 text-ink font-semibold [letter-spacing:var(--tracking-heading)] [line-height:var(--leading-h2)]">
              {heading}
            </h2>
            {lead ? <p className="text-lead text-ink-body">{lead}</p> : null}
          </div>
          <Action cta={cta} size="hero" className="bg-brand-crna hover:bg-brand-crna/90" />
        </InView>
      </div>
    </section>
  );
}
