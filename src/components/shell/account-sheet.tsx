'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * The account button on a phone, and the sheet it opens.
 *
 * Initials in a circle in the top right corner, because that is where every
 * application a person uses puts the same thing. What it opens is short on
 * purpose: which account this is, the way to their own details, and the way
 * out. Signing out is the destructive one, so it sits at the bottom, apart
 * from the rest, where a thumb does not land by accident.
 */
export function AccountSheet({
  email,
  name,
  accountHref,
  signOut,
  labels,
}: {
  email: string | null;
  name: string | null;
  accountHref: string;
  /** The server action that ends the session. A form, never a link. */
  signOut: () => Promise<void>;
  labels: { account: string; signedInAs: string; signOut: string; close: string };
}) {
  const [open, setOpen] = React.useState(false);

  const initials = (name ?? email ?? '?')
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase('sr-RS'))
    .join('');

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="bg-accent-soft text-accent-text inline-flex size-12 items-center justify-center rounded-full text-sm font-semibold"
      >
        <span aria-hidden>{initials}</span>
        <span className="sr-only">{labels.account}</span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={labels.account}
          className="fixed inset-0 z-50 flex items-end bg-black/40"
          onClick={() => {
            setOpen(false);
          }}
        >
          <div
            className="bg-surface w-full rounded-t-[var(--radius-lg)] p-5"
            style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}
            onClick={(event) => {
              event.stopPropagation();
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-ink-muted text-xs">{labels.signedInAs}</p>
                <p className="text-ink truncate font-medium">{email ?? ''}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                }}
                className="text-ink-muted -me-2 -mt-2 inline-flex size-12 items-center justify-center"
              >
                <X aria-hidden strokeWidth={1.5} className="size-5" />
                <span className="sr-only">{labels.close}</span>
              </button>
            </div>

            <a
              href={accountHref}
              className="border-border text-ink mt-4 flex min-h-12 items-center rounded-[var(--radius)] border px-4 font-medium"
            >
              {labels.account}
            </a>

            {/* Apart from the rest, at the bottom: the one action here that
                undoes something. */}
            <div className="border-border mt-5 border-t pt-5">
              <form action={signOut}>
                <Button type="submit" variant="secondary" className="w-full justify-center">
                  {labels.signOut}
                </Button>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
