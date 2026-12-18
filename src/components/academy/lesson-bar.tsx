'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from '@/components/ui/toast';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

/**
 * The bar at the bottom of a lesson: back, how far along, forward.
 *
 * It is fixed, because the one thing a reader wants at the end of a lesson
 * is the next one, and a button that is three screens down is a button they
 * have to go looking for. It is the same bar on a phone, where it replaces
 * the account's own bottom bar for the length of the lesson.
 *
 * The left and right arrow keys move between lessons, as they do in every
 * reader worth using, and `m` marks a lesson finished. They are off while
 * somebody is typing: a question with "m" in it is a question, not a
 * shortcut.
 */
export function LessonBar({
  previousHref,
  nextHref,
  position,
  total,
  percent,
  canMark,
  done,
  lessonId,
  labels,
}: {
  previousHref: string | null;
  nextHref: string | null;
  position: number;
  total: number;
  percent: number;
  /** False for a lesson whose video marks itself. */
  canMark: boolean;
  done: boolean;
  lessonId: string;
  labels: {
    previous: string;
    next: string;
    of: string;
    markDone: string;
    marked: string;
    /** When the server did not take it: the tick goes back. */
    markFailed: string;
    shortcuts: string;
  };
}) {
  const router = useRouter();
  const [marked, setMarked] = React.useState(done);
  const [saving, setSaving] = React.useState(false);

  /*
   * Marked at once, saved after. Reading a lesson is as safe as an action
   * gets: the worst a wrong answer from the server can do is put the tick
   * back, which is what happens, with a line saying so. A spinner on a tick
   * would be a spinner on the cheapest thing in the application.
   */
  const mark = React.useCallback(() => {
    if (marked || saving || !canMark) return;
    setMarked(true);
    setSaving(true);
    void fetch('/api/akademija/napredak', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ lesson: lessonId, done: true }),
    })
      .then((answer) => {
        if (!answer.ok) throw new Error('not saved');
        router.refresh();
      })
      .catch(() => {
        setMarked(false);
        toast({ message: labels.markFailed, tone: 'danger' });
      })
      .finally(() => {
        setSaving(false);
      });
  }, [canMark, labels.markFailed, lessonId, marked, router, saving]);

  React.useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const typing =
        target?.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName ?? '');
      if (typing) return;

      if (event.key === 'ArrowRight' && nextHref) router.push(nextHref);
      else if (event.key === 'ArrowLeft' && previousHref) router.push(previousHref);
      else if (event.key.toLowerCase() === 'm') mark();
      else return;
      event.preventDefault();
    }

    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [mark, nextHref, previousHref, router]);

  return (
    // The bar spans the lesson's own column on a desktop rather than the
    // whole window, because that is where the lesson is; a full-width bar
    // under a centred column reads as part of the page furniture rather
    // than part of what is being read. The line above it is the ordinary
    // divider: it used to be a dark green rule across the window.
    <div
      className="border-border bg-surface/95 fixed inset-x-0 bottom-0 z-50 border-t backdrop-blur-sm"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div
        className="bg-accent h-0.5 transition-[width]"
        style={{ width: `${String(Math.max(0, Math.min(100, percent)))}%` }}
        aria-hidden
      />
      <div className="container-site flex min-h-16 flex-nowrap items-center justify-between gap-3 py-2 lg:mx-auto lg:max-w-[46rem]">
        <div className="flex items-center gap-2">
          {previousHref ? (
            <Button asChild variant="secondary" size="sm">
              <Link href={previousHref}>
                <ArrowLeft aria-hidden strokeWidth={1.5} />
                <span className="hidden sm:inline">{labels.previous}</span>
              </Link>
            </Button>
          ) : null}
        </div>

        <p className="text-ink-body text-sm">
          <span className="tabular" data-numeric>
            {position}
          </span>{' '}
          {labels.of}{' '}
          <span className="tabular" data-numeric>
            {total}
          </span>
          {/* The keys, as keys: a reader scanning the bar sees three
              things to press, not a sentence to read. */}
          <span className="text-ink-muted ms-3 hidden items-center gap-1 lg:inline-flex">
            <Key>←</Key>
            <Key>→</Key>
            <Key>M</Key>
          </span>
        </p>

        <div className="flex items-center gap-2">
          {/* Two states that look like two states: a light green pill with
              a tick when it is done, an outline button when it is not. It
              used to be the same grey button either way, so the only thing
              that said whether a lesson was finished was the word on it. */}
          {canMark ? (
            <button
              type="button"
              disabled={marked || saving}
              onClick={mark}
              aria-pressed={marked}
              className={cn(
                'inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-sm)] border px-3 text-sm font-medium transition-colors',
                marked
                  ? 'border-success bg-success-soft text-ink'
                  : 'border-border-control text-ink-body hover:border-accent',
              )}
            >
              {marked ? <Check aria-hidden strokeWidth={2} className="size-4" /> : null}
              <span>{marked ? labels.marked : labels.markDone}</span>
            </button>
          ) : null}
          {nextHref ? (
            <Button asChild size="sm" className={cn(marked && 'animate-none')}>
              <Link href={nextHref}>
                {labels.next}
                <ArrowRight aria-hidden strokeWidth={1.5} />
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** One key of the keyboard, drawn as one. */
function Key({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="border-border-control bg-surface-sunken text-ink-muted inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] border px-1 font-sans text-[11px]">
      {children}
    </kbd>
  );
}
