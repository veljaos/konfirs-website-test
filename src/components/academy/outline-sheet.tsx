'use client';

import * as React from 'react';
import { ChevronDown, X } from 'lucide-react';

/**
 * The course outline on a phone: one bar, and a sheet behind it.
 *
 * The list of lessons took about 55 % of the first screen, above the title
 * of the lesson somebody opened. It is the right thing on a desktop, where
 * it sits in a column of its own and costs nothing; on a phone it is a
 * wall between a reader and the thing they tapped.
 *
 * So it is one line — where they are, and how far along — that opens the
 * whole list when they want it.
 */
export function OutlineSheet({
  label,
  closeLabel,
  children,
}: {
  /** "Sadržaj (1/3) · 100%". */
  label: string;
  closeLabel: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="border-border bg-surface text-ink flex min-h-12 w-full items-center justify-between gap-3 rounded-[var(--radius)] border px-4 text-sm font-medium"
      >
        <span className="truncate">{label}</span>
        <ChevronDown aria-hidden strokeWidth={1.5} className="size-4 shrink-0" />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={label}
          className="fixed inset-0 z-50 flex items-end bg-black/40"
          onClick={() => {
            setOpen(false);
          }}
        >
          <div
            className="bg-surface max-h-[80dvh] w-full overflow-y-auto rounded-t-[var(--radius-lg)] p-5"
            style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}
            onClick={(event) => {
              event.stopPropagation();
            }}
          >
            <div className="mb-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                }}
                className="text-ink-muted -me-2 -mt-2 inline-flex size-12 items-center justify-center"
              >
                <X aria-hidden strokeWidth={1.5} className="size-5" />
                <span className="sr-only">{closeLabel}</span>
              </button>
            </div>
            {children}
          </div>
        </div>
      ) : null}
    </div>
  );
}
