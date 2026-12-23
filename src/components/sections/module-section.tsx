import * as React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Asset, type Picture } from '@/components/media/asset';
import { InView } from '@/components/motion/in-view';
import { SectionLabel } from '@/components/brand/product-mark';
import { RHYTHM } from './section';

/**
 * One module of Liro Business Apps: a label, a heading, a paragraph, a few
 * ticked lines, and the screens beside them. The screens change sides down
 * the page, which is the only thing keeping six of these from reading as one
 * long column.
 */
export function ModuleSection({
  label,
  heading,
  lead,
  badge,
  bullets,
  waitHref,
  waitLabel,
  assets,
  pictures = [],
  side = 'right',
  anchor,
}: {
  label?: string | null;
  heading: string;
  lead?: string | null;
  badge?: string | null;
  bullets?: string[];
  /** Where to leave an address while the program is still being made. */
  waitHref?: string | null;
  waitLabel?: string;
  assets: string[];
  /** Pictures chosen in the admin, drawn before the manifest's own. */
  pictures?: Picture[];
  side?: 'left' | 'right';
  anchor?: string | null;
}) {
  return (
    <section id={anchor ?? undefined} className={cn('relative', RHYTHM.normal)}>
      <div
        className={cn(
          'container-site flex flex-wrap items-center gap-10 md:gap-16',
          side === 'left' && 'lg:flex-row-reverse',
        )}
      >
        <InView className="motion-section flex min-w-0 flex-[1_1_400px] flex-col gap-4">
          {label ? <SectionLabel label={label} /> : null}
          <h2 className="text-h2 text-ink flex flex-wrap items-center gap-3 font-semibold [letter-spacing:var(--tracking-heading)] [line-height:var(--leading-h2)]">
            {heading}
            {badge ? (
              <span className="text-caption bg-accent-soft text-accent-text rounded-pill px-3 py-1 font-semibold">
                {badge}
              </span>
            ) : null}
          </h2>
          {lead ? <p className="text-lead text-ink-body">{lead}</p> : null}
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
          {waitHref ? (
            <a
              href={waitHref}
              className="text-accent-text self-start font-medium underline underline-offset-4"
            >
              {waitLabel}
            </a>
          ) : null}
        </InView>
        {assets.length || pictures.length ? (
          <div className="flex min-w-0 flex-[1_1_480px] flex-wrap items-center justify-center gap-5">
            {pictures.map((picture) => (
              <Asset key={picture.url ?? ''} code="" media={picture} alt="" />
            ))}
            {assets.map((code) => (
              <Asset key={code} code={code} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
