'use client';

import * as React from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from './button';

/**
 * An address shown in full, with a button that copies it. The address is
 * visible rather than hidden behind the button, because a feed URL is a thing
 * people paste into another application and need to be able to read.
 */
export function CopyLink({
  value,
  label,
  copiedLabel,
  openLabel,
}: {
  value: string;
  label: string;
  copiedLabel: string;
  openLabel?: string;
}) {
  const [copied, setCopied] = React.useState(false);

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      {/* A box that scrolls sideways has to be reachable from the keyboard,
          or the end of a long address is readable only with a mouse. */}
      <code
        tabIndex={0}
        className="min-w-0 flex-1 overflow-x-auto rounded-[var(--radius-sm)] border border-border bg-surface-sunken px-3 py-2 text-sm"
      >
        {value}
      </code>
      <div className="flex shrink-0 gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={copy}>
          {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
          {copied ? copiedLabel : label}
        </Button>
        {openLabel ? (
          <Button asChild variant="ghost" size="sm">
            <a href={value}>{openLabel}</a>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
