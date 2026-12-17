import * as React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Asset, type Picture } from '@/components/media/asset';
import { InView } from '@/components/motion/in-view';
import { Action } from './action';
import { Section, SectionHeading } from './section';
import type { LinkLike } from './types';

/** Words on one side, one picture on the other. */
export function AssetSection({
  eyebrow,
  heading,
  intro,
  assetCode,
  assetMedia,
  cta,
  bullets,
  side = 'right',
  anchor,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  assetCode?: string | null;
  /** A picture chosen in the admin, which wins over the code. */
  assetMedia?: Picture | null;
  cta?: LinkLike | null;
  bullets?: string[];
  side?: 'left' | 'right';
  anchor?: string | null;
}) {
  return (
    <Section anchor={anchor}>
      <div
        className={cn(
          'flex flex-wrap items-center gap-10 md:gap-14',
          side === 'left' && 'lg:flex-row-reverse',
        )}
      >
        <InView className="motion-section flex min-w-0 flex-[1_1_400px] flex-col items-start gap-5">
          <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
          {bullets?.length ? (
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              {bullets.map((text, index) => (
                <li
                  key={`${String(index)}-${text}`}
                  className="text-body text-ink-body flex items-start gap-2.5"
                >
                  <Check
                    aria-hidden
                    className="text-accent-text mt-1 size-4 shrink-0"
                    strokeWidth={2.5}
                  />
                  {text}
                </li>
              ))}
            </ul>
          ) : null}
          <Action cta={cta} />
        </InView>
        {assetCode || assetMedia ? (
          <div className="flex min-w-0 flex-[1_1_440px] justify-center">
            <Asset code={assetCode ?? ''} media={assetMedia} />
          </div>
        ) : null}
      </div>
    </Section>
  );
}
