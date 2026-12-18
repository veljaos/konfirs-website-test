'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/**
 * The SHA-256 of a build, and a button that copies it.
 *
 * Somebody who checks a checksum is doing it in a terminal, beside this
 * window. Selecting sixty-four characters with a mouse is how that check
 * gets skipped, so there is a button.
 */
export function CopyHash({ hash, label }: { hash: string; label: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <p className="mt-2 flex flex-wrap items-center gap-2">
      <code className="text-ink-body text-xs break-all">{hash}</code>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard.writeText(hash).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          });
        }}
        className="border-border-control text-ink-body hover:border-accent inline-flex min-h-8 items-center gap-1 rounded-full border px-3 text-xs"
      >
        {copied ? (
          <Check aria-hidden strokeWidth={1.5} className="text-success size-3.5" />
        ) : (
          <Copy aria-hidden strokeWidth={1.5} className="size-3.5" />
        )}
        {label}
      </button>
    </p>
  );
}
