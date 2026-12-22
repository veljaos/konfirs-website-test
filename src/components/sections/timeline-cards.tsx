import * as React from 'react';
import { cn } from '@/lib/cn';
import { Asset, type Picture } from '@/components/media/asset';
import { InView } from '@/components/motion/in-view';
import { Card, CardText, CardTitle } from '@/components/ui/card';
import { Section, SectionHeading, SectionNote } from './section';

export interface TimelineCardItem {
  id?: string | number;
  asset?: string | null;
  /** A picture chosen in the admin, drawn instead of the code. */
  picture?: Picture | null;
  when?: string | null;
  who?: string | null;
  /** `you` is a step the visitor takes, and it is the one that stands out. */
  tone?: 'us' | 'you';
  title: string;
  text?: string | null;
}

/**
 * A month told as cards: when it happens, who does it, and the screen it
 * happens on. "Vi, u Liro Business Apps" is a pill in the accent, because the whole point
 * of the section is how rarely it says Vi.
 */
export function TimelineCards({
  eyebrow,
  heading,
  intro,
  items,
  note,
  anchor,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  items: TimelineCardItem[];
  note?: string | null;
  anchor?: string | null;
}) {
  if (!items.length) return null;
  const grid =
    items.length >= 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3';

  // The room for pictures is there when the row has at least one. Kept for
  // all of them then, so the titles stay on one line.
  const pictured = items.some((item) => item.asset || item.picture);

  return (
    <Section anchor={anchor}>
      <SectionHeading
        eyebrow={eyebrow}
        heading={heading}
        intro={intro}
        className="mb-10 md:mb-12"
      />
      <InView className={cn('motion-section grid gap-4', grid)}>
        {items.map((item, index) => (
          <Card
            key={String(item.id ?? `${item.title}-${index}`)}
            as="article"
            size="lg"
            padding="none"
            className="flex flex-col overflow-hidden"
          >
            {pictured ? (
              <div className="bg-surface-sunken flex h-[190px] items-center justify-center overflow-hidden p-5">
                {item.asset || item.picture ? (
                  <Asset code={item.asset ?? ''} media={item.picture} alt="" fit />
                ) : null}
              </div>
            ) : null}
            <div className="flex flex-col gap-2 px-6 pt-5 pb-6">
              {item.when || item.who ? (
                <div className="flex items-center justify-between gap-3">
                  {item.when ? (
                    <span className="text-small text-ink-muted font-semibold [font-variant-numeric:tabular-nums]">
                      {item.when}
                    </span>
                  ) : (
                    <span />
                  )}
                  {item.who ? (
                    <span
                      className={cn(
                        'text-caption rounded-pill px-2.5 py-1 font-semibold',
                        item.tone === 'you'
                          ? 'bg-accent text-accent-ink'
                          : 'bg-accent-soft text-accent-text',
                      )}
                    >
                      {item.who}
                    </span>
                  ) : null}
                </div>
              ) : null}
              <CardTitle>{item.title}</CardTitle>
              {item.text ? <CardText className="mt-0">{item.text}</CardText> : null}
            </div>
          </Card>
        ))}
      </InView>
      {note ? <SectionNote>{note}</SectionNote> : null}
    </Section>
  );
}
