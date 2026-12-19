import * as React from 'react';
import Image from 'next/image';
import { Section, SectionHeading } from './section';
import { InView } from '@/components/motion/in-view';
import type { MediaLike } from './types';

export interface HistoryEntry {
  id: string | number;
  when: string;
  title: string;
  text?: string | null;
  picture?: MediaLike | null;
}

/**
 * A history, as a line down the page.
 *
 * The line is the time, so the line is the animation: it grows from the
 * first year to the last as the section comes into view, and each entry
 * fades up a beat behind it. That is the one animation a history earns, and
 * it is 150 to 200 ms per step as UX-RULES asks.
 *
 * `prefers-reduced-motion` is honoured in `globals.css`, where the
 * `motion-section` class is defined: a reader who has asked for less
 * movement is handed the finished line.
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

      <InView className="motion-timeline relative mt-10">
        {/* The line itself, behind the entries. It is drawn with a scale
            transform rather than a height, so it costs one composited
            property and nothing reflows while it grows. */}
        <span
          aria-hidden
          className="bg-border absolute top-2 bottom-2 left-[7px] w-px origin-top md:left-[11px]"
          data-timeline-line
        />

        <ol className="m-0 flex list-none flex-col gap-10 p-0">
          {entries.map((entry, index) => (
            <li
              key={entry.id}
              className="motion-step relative ps-8 md:ps-12"
              style={{ '--step': String(index) } as React.CSSProperties}
            >
              <span
                aria-hidden
                className="border-surface bg-accent absolute top-1.5 left-0 size-4 rounded-full border-2 md:size-6"
              />
              <p className="font-heading text-accent-text text-lg font-semibold tabular-nums">
                {entry.when}
              </p>
              <h3 className="font-heading text-ink mt-1 text-xl font-semibold">{entry.title}</h3>
              {entry.text ? <p className="text-ink-body measure mt-2">{entry.text}</p> : null}
              {entry.picture?.url ? (
                <Image
                  src={entry.picture.url}
                  alt={entry.picture.alt ?? ''}
                  width={entry.picture.width ?? 960}
                  height={entry.picture.height ?? 540}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="border-border mt-4 w-full max-w-xl rounded-xl border object-cover"
                />
              ) : null}
            </li>
          ))}
        </ol>
      </InView>
    </Section>
  );
}
