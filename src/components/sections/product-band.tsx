import * as React from 'react';
import { Asset, type Picture } from '@/components/media/asset';
import { InView } from '@/components/motion/in-view';
import { LiroLockup } from '@/components/shell/wordmark';
import { Action } from './action';
import type { LinkLike } from './types';
import { RHYTHM } from './section';
import { cn } from '@/lib/cn';

/**
 * The one dark band a light page is allowed: Liro Business Apps on the
 * Konfirs home page.
 *
 * `band-dark` swaps the tokens for the dark set inside this element only, so
 * the page around it stays light and nothing here needs a colour of its own.
 * The band sits inside the page's own margin, as a rounded panel, rather
 * than running edge to edge.
 */
export function ProductBand({
  wordmark = true,
  heading,
  lead,
  cta,
  assetCode,
  assetMedia,
  anchor,
}: {
  wordmark?: boolean;
  heading: string;
  lead?: string | null;
  cta?: LinkLike | null;
  assetCode?: string | null;
  /** A picture chosen in the admin, which wins over the code. */
  assetMedia?: Picture | null;
  anchor?: string | null;
}) {
  return (
    <section id={anchor ?? undefined} className={cn('relative', RHYTHM.tight)}>
      <div className="container-site">
        <div className="band-dark gradient-panel text-ink-body flex flex-wrap items-center gap-10 p-8 md:gap-12 md:p-16">
          <InView className="motion-section flex min-w-0 flex-[1_1_400px] flex-col items-start gap-5">
            {wordmark ? <LiroLockup height={26} /> : null}
            <h2 className="text-h2 text-ink font-semibold [letter-spacing:var(--tracking-heading)] [line-height:var(--leading-h2)]">
              {heading}
            </h2>
            {lead ? <p className="text-lead max-w-[30rem]">{lead}</p> : null}
            <Action cta={cta} variant="onLight" size="hero" />
          </InView>
          {assetCode || assetMedia ? (
            <div className="flex min-w-0 flex-[1_1_440px] justify-center">
              <Asset code={assetCode ?? ''} media={assetMedia} alt="" />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
