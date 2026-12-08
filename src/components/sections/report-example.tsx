import * as React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Asset } from '@/components/media/asset';
import { InView } from '@/components/motion/in-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Section, SectionHeading } from './section';

export interface ReportCard {
  key: string;
  asset?: string | null;
  title: string;
  text?: string | null;
  forWhom?: string | null;
  ctaLabel?: string | null;
  demoUrl?: string | null;
}

/**
 * The report itself first, then the two places it can be read.
 *
 * Each card's button reads its address from the document. While that field
 * is empty no button is rendered, because the demos come after Liro Core and
 * a button that goes nowhere is worse than no button at all.
 */
export function ReportExample({
  eyebrow,
  heading,
  intro,
  assetCode,
  cards,
  level = 2,
  anchor,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  assetCode?: string | null;
  cards: ReportCard[];
  /** 1 when this section opens the page and carries its only h1. */
  level?: 1 | 2;
  anchor?: string | null;
}) {
  return (
    <Section anchor={anchor}>
      <SectionHeading
        eyebrow={eyebrow}
        heading={heading}
        intro={intro}
        level={level}
        align="center"
        className="mb-10 md:mb-12"
      />
      {assetCode ? (
        <div className="mb-6 flex justify-center">
          <Asset code={assetCode} />
        </div>
      ) : null}
      {cards.length ? (
        <InView className={cn('motion-section grid gap-5', cards.length > 1 && 'md:grid-cols-2')}>
          {cards.map((card) => (
            <Card
              key={card.key}
              as="article"
              size="lg"
              padding="none"
              className="flex flex-col overflow-hidden"
            >
              {/*
                A box of a fixed height, so two cards side by side line up
                whatever shape the two pictures turn out to be, and nothing
                moves when a frame is replaced by the real screen.
              */}
              {card.asset ? (
                <div className="bg-surface-sunken flex h-[260px] items-center justify-center overflow-hidden p-6">
                  <Asset code={card.asset} alt="" fit />
                </div>
              ) : null}
              <div className="flex flex-1 flex-col gap-3 p-8">
                <h3 className="text-h3 text-ink font-semibold">{card.title}</h3>
                {card.text ? <p className="text-body text-ink-body">{card.text}</p> : null}
                {card.forWhom ? <p className="text-small text-ink-muted">{card.forWhom}</p> : null}
                {card.demoUrl && card.ctaLabel ? (
                  <Button asChild variant="secondary" className="mt-auto self-start">
                    <Link href={card.demoUrl}>
                      {card.ctaLabel}
                      <ArrowRight aria-hidden strokeWidth={1.5} />
                    </Link>
                  </Button>
                ) : null}
              </div>
            </Card>
          ))}
        </InView>
      ) : null}
    </Section>
  );
}
