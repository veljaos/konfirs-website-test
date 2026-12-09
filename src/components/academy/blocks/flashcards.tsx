'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';

/**
 * Flashcards: a front, a back, and a way through the pack.
 *
 * It is a button rather than a hover trick, so it works by touch and by
 * keyboard; the card's two sides are one live region, so turning a card reads
 * the new side out rather than leaving a screen reader on the old one.
 */
export function LessonFlashcards({
  title,
  cards,
  labels,
}: {
  title: string | null;
  cards: { front: string; back: string }[];
  labels: {
    flip: string;
    next: string;
    previous: string;
    /**
     * One line per card, already worded. It is a list rather than a function
     * because a function cannot cross from a server component into this one,
     * and the lesson page is a server component.
     */
    positions: string[];
  };
}) {
  const [index, setIndex] = React.useState(0);
  const [turned, setTurned] = React.useState(false);
  const card = cards[index];
  if (!card) return null;

  const go = (step: number) => {
    setIndex((previous) => (previous + step + cards.length) % cards.length);
    setTurned(false);
  };

  return (
    <section className="border-border bg-surface my-6 rounded-lg border p-5">
      {title ? <h3 className="font-medium">{title}</h3> : null}

      <button
        type="button"
        onClick={() => setTurned((previous) => !previous)}
        aria-pressed={turned}
        className="border-border-control bg-surface-sunken hover:border-outline-hover mt-3 flex min-h-32 w-full items-center justify-center rounded-lg border p-6 text-center"
      >
        <span aria-live="polite" className="text-lg">
          {turned ? card.back : card.front}
        </span>
      </button>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-small text-ink-body">{labels.positions[index] ?? ''}</p>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => setTurned((p) => !p)}>
            {labels.flip}
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => go(-1)}>
            {labels.previous}
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => go(1)}>
            {labels.next}
          </Button>
        </div>
      </div>
    </section>
  );
}
