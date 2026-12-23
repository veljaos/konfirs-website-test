import * as React from 'react';
import { cn } from '@/lib/cn';
import { Section, SectionHeading } from './section';
import { Asset } from '@/components/media/asset';
import { InView } from '@/components/motion/in-view';
import type { MediaLike } from './types';

export interface HistoryEntry {
  id: string | number;
  when: string;
  title: string;
  text?: string | null;
  /** A picture from the library, which wins over the code. */
  picture?: MediaLike | null;
  /** The code of a drawing from the design package. */
  asset?: string | null;
}

/**
 * A history, as a line down the page.
 *
 * The line is the time, so the line is the animation. Every entry draws its
 * own piece of it, down to the next one, when the reader reaches it, and
 * the picture and the text come in with that piece: once, and never on the
 * way back up.
 *
 * A picture and its text stand side by side, and change sides down the
 * line. On a phone the line is on the left and the picture is above the
 * text. The pictures are drawings without a background, so nothing is put
 * around them.
 *
 * `prefers-reduced-motion` is honoured in `globals.css`, where
 * `motion-timeline` is defined: a reader who has asked for less movement is
 * handed the finished line.
 */
export function HistoryLine({
  eyebrow,
  heading,
  intro,
  entries,
  anchor,
  spacing,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  entries: HistoryEntry[];
  anchor?: string | null;
  spacing?: 'normal' | 'tight' | 'loose' | null;
}) {
  if (!entries.length) return null;

  return (
    <Section anchor={anchor} spacing={spacing ?? 'normal'}>
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />

      <ol className="m-0 mt-10 flex list-none flex-col p-0 md:mt-14">
        {entries.map((entry, index) => {
          const last = index === entries.length - 1;
          const pictureFirst = index % 2 === 0;
          const drawn = Boolean(entry.picture?.url || entry.asset);
          return (
            <li key={entry.id}>
              <InView
                className={cn(
                  'motion-timeline relative ps-8 md:grid md:grid-cols-2 md:items-center md:gap-x-24 md:ps-0',
                  last ? '' : 'pb-14 md:pb-20',
                )}
              >
                {/* Drawn with a scale transform rather than a height, so it
                    costs one composited property and nothing reflows. */}
                {last ? null : (
                  <span
                    aria-hidden
                    className="bg-border absolute top-2 -bottom-2 left-[7px] w-px origin-top md:top-1/2 md:-bottom-1/2 md:left-1/2"
                    data-timeline-line
                  />
                )}
                <span
                  aria-hidden
                  className="border-surface bg-accent absolute top-1.5 left-0 z-10 size-4 rounded-full border-2 md:top-1/2 md:left-1/2 md:size-6 md:-translate-x-1/2 md:-translate-y-1/2"
                />
                {drawn ? (
                  <div
                    className={cn(
                      'motion-step mb-5 md:mb-0',
                      pictureFirst ? 'md:justify-self-end' : 'md:order-2',
                    )}
                  >
                    <Asset
                      code={entry.asset ?? ''}
                      media={entry.picture}
                      // On a phone two and a half dots to the point, not
                      // three: four big drawings stay under 600 KB.
                      sizes="(max-width: 767px) 66vw, 480px"
                      className="max-w-[min(480px,100%)]"
                    />
                  </div>
                ) : null}
                <div
                  className={cn(
                    'motion-step',
                    drawn && !pictureFirst && 'md:justify-self-end',
                    !drawn && pictureFirst && 'md:col-start-2',
                  )}
                  style={{ '--step': '1' } as React.CSSProperties}
                >
                  <p className="font-heading text-accent-text text-lg font-semibold tabular-nums">
                    {entry.when}
                  </p>
                  <h3 className="font-heading text-ink mt-1 text-xl font-semibold">
                    {entry.title}
                  </h3>
                  {entry.text ? <p className="text-ink-body measure mt-2">{entry.text}</p> : null}
                </div>
              </InView>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
