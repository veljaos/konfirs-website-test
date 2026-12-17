'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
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
    shortcuts: string;
  };
}) {
  const router = useRouter();
  const [marked, setMarked] = React.useState(done);
  const [saving, setSaving] = React.useState(false);

  const mark = React.useCallback(() => {
    if (marked || saving || !canMark) return;
    setSaving(true);
    void fetch('/api/akademija/napredak', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ lesson: lessonId, done: true }),
    })
      .then(() => {
        setMarked(true);
        router.refresh();
      })
      .finally(() => {
        setSaving(false);
      });
  }, [canMark, lessonId, marked, router, saving]);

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
    <div className="border-border bg-surface/95 fixed inset-x-0 bottom-0 z-50 border-t backdrop-blur-sm">
      <div
        className="bg-accent h-0.5 transition-[width] duration-[var(--duration-touch)]"
        style={{ width: `${String(Math.max(0, Math.min(100, percent)))}%` }}
        aria-hidden
      />
      <div className="container-site flex min-h-16 flex-wrap items-center justify-between gap-3 py-2">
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
          <span className="text-ink-muted ms-3 hidden lg:inline">{labels.shortcuts}</span>
        </p>

        <div className="flex items-center gap-2">
          {canMark ? (
            <Button
              type="button"
              variant={marked ? 'ghost' : 'secondary'}
              size="sm"
              disabled={marked || saving}
              onClick={mark}
            >
              {marked ? labels.marked : labels.markDone}
            </Button>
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
