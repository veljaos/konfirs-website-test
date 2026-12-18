'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * The one place a short message appears after something was done.
 *
 * It exists for one reason: an action that is safe and undoable should
 * happen at once and say so, rather than ask "are you sure" about marking a
 * lesson read. So the screen changes immediately, a line appears at the
 * bottom saying what happened, and for the ten seconds it is there the
 * action can be taken back.
 *
 * Only safe actions. Money, a signature, a document, an invoice to the tax
 * administration, a mail to more than one person, a deleted account: none
 * of those are undoable in ten seconds, so they keep their confirmation and
 * their server answer. That rule is in docs/UX-RULES.md and it is not a
 * matter of taste.
 *
 * There is no provider and no context: a toast is raised by a function any
 * component can import, through one browser event. A provider would mean
 * wrapping every page in a client component, and the pages are mostly
 * server-rendered.
 */
export interface ToastRequest {
  /** What happened, in the past tense: "Lekcija je označena kao pročitana." */
  message: string;
  tone?: 'info' | 'danger';
  /** Offered for ten seconds, for an action that can be taken back. */
  undo?: { label: string; run: () => void };
  /** Runs when the ten seconds pass without an undo. */
  commit?: () => void;
}

const EVENT = 'konfirs:toast';
const LIFETIME = 10_000;

/** Raise a toast. Does nothing on the server, where there is no screen. */
export function toast(request: ToastRequest): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<ToastRequest>(EVENT, { detail: request }));
}

interface Shown extends ToastRequest {
  id: number;
}

/**
 * Where the toasts are drawn. One per host shell, at the end of the body,
 * so nothing it sits over can scroll it away.
 */
export function ToastHost({ dismissLabel }: { dismissLabel: string }) {
  const [shown, setShown] = React.useState<Shown[]>([]);
  const timers = React.useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const close = React.useCallback((id: number, undone: boolean) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    setShown((before) => {
      const found = before.find((entry) => entry.id === id);
      // Committing on close rather than on a timer alone: closing the line
      // by hand means "yes, do it", and waiting means the same.
      if (found && !undone) found.commit?.();
      return before.filter((entry) => entry.id !== id);
    });
  }, []);

  React.useEffect(() => {
    const onToast = (event: Event) => {
      const request = (event as CustomEvent<ToastRequest>).detail;
      const id = Date.now() + Math.random();
      setShown((before) => [...before, { ...request, id }]);
      timers.current.set(
        id,
        setTimeout(() => {
          close(id, false);
        }, LIFETIME),
      );
    };
    window.addEventListener(EVENT, onToast);
    const held = timers.current;
    return () => {
      window.removeEventListener(EVENT, onToast);
      for (const timer of held.values()) clearTimeout(timer);
      held.clear();
    };
  }, [close]);

  if (!shown.length) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 p-4"
      style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}
    >
      {shown.map((entry) => (
        <div
          key={entry.id}
          role="status"
          aria-live="polite"
          className={cn(
            'pointer-events-auto flex w-full max-w-[32rem] items-center gap-3 rounded-[var(--radius)] border px-4 py-3 text-sm shadow-[var(--shadow-float)]',
            entry.tone === 'danger'
              ? 'border-danger bg-danger-soft text-ink'
              : 'border-border bg-surface text-ink',
          )}
        >
          <span className="flex-1">{entry.message}</span>
          {entry.undo ? (
            <button
              type="button"
              onClick={() => {
                entry.undo?.run();
                close(entry.id, true);
              }}
              className="text-accent-text min-h-11 shrink-0 font-medium underline underline-offset-4"
            >
              {entry.undo.label}
            </button>
          ) : null}
          <button
            type="button"
            aria-label={dismissLabel}
            onClick={() => {
              close(entry.id, false);
            }}
            className="text-ink-muted hover:text-ink flex size-11 shrink-0 items-center justify-center rounded-full"
          >
            <X aria-hidden strokeWidth={1.75} className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
