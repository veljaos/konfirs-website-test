'use client';

import * as React from 'react';
import { Search } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * The search box, with what it would find shown as you type.
 *
 * It stays a plain GET form underneath: the query ends up in the address,
 * Enter submits it, and everything works before any of this has loaded. The
 * list is an addition, not a replacement, so a reader who types a whole
 * question and presses Enter never waits for it.
 *
 * Suggestions start at the second character, as the specification asks.
 * They are debounced and the earlier request is abandoned, so a fast typist
 * never sees the answer to a prefix they have already left behind.
 */

export interface Suggestion {
  title: string;
  heading: string;
  kind: string;
  site: string;
  path: string;
  access: string;
}

export function SearchTypeahead({
  action,
  term = '',
  locale,
  label,
  placeholder,
  submit,
  kindLabels,
  originOf,
  autoFocus = false,
  className,
}: {
  action: string;
  term?: string;
  locale: string;
  label: string;
  placeholder: string;
  submit: string;
  /** The reader's word for each kind: tekst, pojam, kalkulator. */
  kindLabels: Record<string, string>;
  /** Where a result on another host lives. */
  originOf: Record<string, string>;
  autoFocus?: boolean;
  className?: string;
}) {
  const [value, setValue] = React.useState(term);
  const [hits, setHits] = React.useState<Suggestion[]>([]);
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const box = React.useRef<HTMLDivElement>(null);
  // Until something is typed there is nothing to suggest: a page that opens
  // with its results already has them, and the list would cover the first.
  const typed = React.useRef(false);

  React.useEffect(() => {
    if (!typed.current) return;
    const text = value.trim();
    const abort = new AbortController();
    const timer = setTimeout(() => {
      // Under two characters there is nothing to suggest, and the list is
      // cleared here rather than in the effect's body: clearing it there
      // would be a second render for every keystroke.
      if (text.length < 2) {
        setHits([]);
        setOpen(false);
        return;
      }
      void fetch(
        `/api/pretraga/predlog?q=${encodeURIComponent(text)}&locale=${encodeURIComponent(locale)}`,
        { signal: abort.signal },
      )
        .then((response) => response.json() as Promise<{ hits: Suggestion[] }>)
        .then((answer) => {
          setHits(answer.hits ?? []);
          setOpen(true);
          setActive(-1);
        })
        .catch(() => undefined);
    }, 150);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [value, locale]);

  React.useEffect(() => {
    const away = (event: MouseEvent) => {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', away);
    return () => {
      document.removeEventListener('mousedown', away);
    };
  }, []);

  const href = (hit: Suggestion) => {
    const origin = originOf[hit.site];
    return origin ? `${origin}${hit.path}` : hit.path;
  };

  return (
    <div ref={box} className={cn('relative w-full max-w-2xl', className)}>
      <form action={action} method="get" role="search">
        <label htmlFor="q" className="sr-only">
          {label}
        </label>
        <div className="border-border-control bg-surface focus-within:border-accent focus-within:ring-accent/20 flex items-center gap-2 rounded-[var(--radius)] border ps-4 transition-colors focus-within:ring-4">
          <Search className="text-ink-muted size-5 shrink-0" aria-hidden strokeWidth={1.5} />
          <input
            id="q"
            name="q"
            type="search"
            value={value}
            onChange={(event) => {
              typed.current = true;
              setValue(event.currentTarget.value);
            }}
            onFocus={() => {
              if (hits.length) setOpen(true);
            }}
            onKeyDown={(event) => {
              if (!open || hits.length === 0) return;
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                setActive((at) => (at + 1) % hits.length);
              } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                setActive((at) => (at <= 0 ? hits.length - 1 : at - 1));
              } else if (event.key === 'Escape') {
                setOpen(false);
              } else if (event.key === 'Enter' && active >= 0) {
                event.preventDefault();
                const hit = hits[active];
                if (hit) window.location.href = href(hit);
              }
            }}
            placeholder={placeholder}
            autoFocus={autoFocus}
            autoComplete="off"
            role="combobox"
            aria-expanded={open && hits.length > 0}
            aria-controls="pretraga-predlozi"
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? `predlog-${String(active)}` : undefined}
            className="text-ink placeholder:text-ink-muted min-h-13 w-full bg-transparent text-base outline-none"
          />
          <button
            type="submit"
            className="bg-accent text-accent-ink m-1.5 min-h-10 shrink-0 rounded-[var(--radius-sm)] px-5 font-medium"
          >
            {submit}
          </button>
        </div>
      </form>

      {open && hits.length > 0 ? (
        <ul
          id="pretraga-predlozi"
          role="listbox"
          className="border-border bg-surface absolute z-30 mt-2 w-full overflow-hidden rounded-[var(--radius)] border shadow-lg"
        >
          {hits.map((hit, index) => (
            <li key={`${hit.site}${hit.path}`} role="presentation">
              <a
                id={`predlog-${String(index)}`}
                role="option"
                aria-selected={index === active}
                href={href(hit)}
                onMouseEnter={() => {
                  setActive(index);
                }}
                className={cn(
                  'flex items-baseline justify-between gap-3 px-4 py-3 text-sm',
                  index === active ? 'bg-surface-raised' : '',
                )}
              >
                <span className="text-ink min-w-0 truncate">
                  {hit.title}
                  {hit.heading ? <span className="text-ink-muted"> · {hit.heading}</span> : null}
                </span>
                <span className="text-ink-muted shrink-0 text-xs uppercase tracking-wide">
                  {kindLabels[hit.kind] ?? hit.kind}
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
