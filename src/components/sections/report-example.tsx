import * as React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Asset, type Picture } from '@/components/media/asset';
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
  assetMedia,
  cards,
  level = 2,
  anchor,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  assetCode?: string | null;
  /** A picture chosen in the admin, which wins over the code. */
  assetMedia?: Picture | null;
  cards: ReportCard[];
  /** 1 when this section opens the page and carries its only h1. */
  level?: 1 | 2;
  anchor?: string | null;
}) {
  // A card sits one step under the section's own heading, so a hero section
  // (whose heading is the page's h1) gives its cards h2 and an ordinary
  // section gives them h3. Skipping a level is the one accessibility fault
  // Lighthouse still catches on a page that otherwise scores 100.
  const CardHeading = level === 1 ? 'h2' : 'h3';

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
      {assetCode || assetMedia ? (
        <div className="mb-6 flex justify-center">
          <Asset code={assetCode ?? ''} media={assetMedia} />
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
                <CardHeading className="text-h3 text-ink font-semibold">{card.title}</CardHeading>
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
