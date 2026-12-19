import * as React from 'react';
import { cn } from '@/lib/cn';
import { Asset, type Picture } from '@/components/media/asset';
import { InView } from '@/components/motion/in-view';
import { Card, CardText, CardTitle } from '@/components/ui/card';
import { Action } from './action';
import { Section, SectionHeading, SectionNote } from './section';
import type { LinkLike } from './types';

export interface ValueCardItem {
  id?: string | number;
  asset?: string | null;
  /** A picture chosen in the admin, drawn instead of the code. */
  picture?: Picture | null;
  title: string;
  text?: string | null;
  /** Where this topic continues: another host, a calculator, the base. */
  link?: LinkLike | null;
}

/**
 * Two to six cards, each with one of the imagery elements above its title.
 * The picture sits on the sunken surface with a border under it, so a card
 * reads as a card whether its picture has arrived or is still a frame.
 */
export function ValueCards({
  eyebrow,
  heading,
  intro,
  items,
  columns = '3',
  note,
  cta,
  anchor,
  spacing,
  headingLevel = 2,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  items: ValueCardItem[];
  columns?: '2' | '3' | '4';
  note?: string | null;
  /** A link beside the heading: the whole glossary, the whole list. */
  cta?: LinkLike | null;
  anchor?: string | null;
  /** Vertical rhythm, from the admin: a short section takes less. */
  spacing?: 'normal' | 'tight' | 'loose' | null;
  headingLevel?: 2 | 3;
}) {
  if (!items.length) return null;
  const grid = {
    '2': 'sm:grid-cols-2',
    '3': 'sm:grid-cols-2 lg:grid-cols-3',
    '4': 'sm:grid-cols-2 lg:grid-cols-4',
  }[columns];

  return (
    <Section anchor={anchor} spacing={spacing ?? 'normal'}>
      <div
        className={cn(
          'flex flex-wrap items-end justify-between gap-x-10 gap-y-4',
          (heading || intro) && 'mb-10 md:mb-14',
        )}
      >
        <SectionHeading
          eyebrow={eyebrow}
          heading={heading}
          intro={intro}
          level={headingLevel}
          className="min-w-0 flex-1"
        />
        <Action cta={cta} variant="link" />
      </div>
      {/* Room inside the cards, not only between the sections.
          Veljko's note on Znanje in round 7b was that it reads tight, and
          what was tight was the inside: six-pixel-short padding, a five
          gap, and a title sitting on its text. Four narrow cards need more
          of both than two wide ones, so the padding follows the count. */}
      <InView className={cn('motion-section grid gap-6 lg:gap-8', grid)}>
        {items.map((item, index) => (
          <Card
            key={String(item.id ?? `${item.title}-${index}`)}
            as="article"
            size="lg"
            padding={columns === '4' ? 'md' : 'lg'}
            className="flex flex-col overflow-hidden"
          >
            {item.asset || item.picture ? (
              <div
                className={cn(
                  'bg-surface-sunken border-border mb-6 flex h-[150px] items-center justify-center overflow-hidden border-b',
                  // Three sides, not the shorthand: `-m-8 mb-6` is a
                  // shorthand and a longhand for the same property, and
                  // which one wins depends on the order Tailwind emits
                  // them in, not on the order they are written. It lost,
                  // the bottom margin went negative, and the title sat on
                  // the picture.
                  columns === '4' ? '-mx-6 -mt-6 p-6' : '-mx-8 -mt-8 p-8',
                )}
              >
                <Asset code={item.asset ?? ''} media={item.picture} alt="" />
              </div>
            ) : null}
            <CardTitle as={headingLevel === 2 ? 'h3' : 'h4'}>{item.title}</CardTitle>
            {item.text ? <CardText>{item.text}</CardText> : null}
            {item.link?.label && item.link.href ? (
              <p className="mt-auto pt-4">
                <Action cta={item.link} variant="link" />
              </p>
            ) : null}
          </Card>
        ))}
      </InView>
      {note ? <SectionNote>{note}</SectionNote> : null}
    </Section>
  );
}
