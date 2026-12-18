'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Search, CornerDownLeft } from 'lucide-react';
import { cn } from '@/lib/cn';
import { commandFor } from '@/lib/search/commands';
import type { Locale } from '@/lib/i18n/locales';
import type { Suggestion } from './typeahead';

/**
 * Ctrl+K, and the magnifier in the header: one box over the page that
 * searches everything and recognises a few things that are not searches.
 *
 * It is the same backend as /pretraga, so a result here and a result there
 * are the same result. What it adds is reach: a reader three pages deep does
 * not have to go back to the search page to ask something.
 *
 * It is off unless Veljko switches it on in Admin → Podešavanja. The reason
 * is in the round-seven report: the search's own evaluation reaches hit@3 of
 * 64 % against a target of 90 %, and a palette is a promise that the box
 * knows the site. Until the box earns it, the page with the filters and the
 * highlighted passages is the honest way in.
 */
export function CommandPalette({
  locale,
  labels,
  kindLabels,
  originOf,
}: {
  locale: Locale;
  labels: {
    open: string;
    title: string;
    placeholder: string;
    hint: string;
    empty: string;
    commandSalary: string;
    commandGlossary: string;
    commandCertificate: string;
    commandTrainings: string;
    close: string;
  };
  kindLabels: Record<string, string>;
  originOf: Record<string, string>;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState('');
  const [hits, setHits] = React.useState<Suggestion[]>([]);
  const [active, setActive] = React.useState(0);
  const field = React.useRef<HTMLInputElement>(null);

  // Ctrl+K and Cmd+K, and Escape to close. The shortcut is deliberately the
  // one every other application uses: a shortcut nobody guesses is a
  // shortcut nobody presses.
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((before) => !before);
      } else if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => field.current?.focus(), 0);
    return () => {
      clearTimeout(timer);
    };
  }, [open]);

  React.useEffect(() => {
    const text = value.trim();
    const abort = new AbortController();
    const timer = setTimeout(() => {
      if (text.length < 2) {
        setHits([]);
        return;
      }
      void fetch(
        `/api/pretraga/predlog?q=${encodeURIComponent(text)}&locale=${encodeURIComponent(locale)}`,
        { signal: abort.signal },
      )
        .then((answer) => answer.json() as Promise<{ hits: Suggestion[] }>)
        .then((answer) => {
          setHits(answer.hits ?? []);
          setActive(0);
        })
        .catch(() => {
          // An abandoned request is not an error worth a message.
        });
    }, 180);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [value, locale]);

  const command = commandFor(value, locale);
  const commandLabel = command
    ? {
        salary: labels.commandSalary,
        glossary: labels.commandGlossary,
        certificate: labels.commandCertificate,
        trainings: labels.commandTrainings,
      }[command.key]
    : null;

  const rows: { href: string; title: string; note: string }[] = [
    ...(command && commandLabel
      ? [
          {
            href: command.href,
            title: command.value ? `${commandLabel}: ${command.value}` : commandLabel,
            note: '',
          },
        ]
      : []),
    ...hits.map((hit) => ({
      href: hit.site === 'www' ? hit.path : `${originOf[hit.site] ?? ''}${hit.path}`,
      title: hit.title,
      note: [kindLabels[hit.kind] ?? hit.kind, hit.heading].filter(Boolean).join(' · '),
    })),
  ];

  const go = (href: string) => {
    setOpen(false);
    setValue('');
    if (href.startsWith('http')) window.location.assign(href);
    else router.push(href);
  };

  return (
    <>
      <button
        type="button"
        aria-label={labels.open}
        onClick={() => {
          setOpen(true);
        }}
        className="text-ink-body hover:text-ink flex size-11 items-center justify-center rounded-full transition-colors"
      >
        <Search aria-hidden strokeWidth={1.75} className="size-5" />
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-0 sm:p-6 sm:pt-24"
          onClick={() => {
            setOpen(false);
          }}
        >
          {/* On a phone it fills the screen: a 400 px box floating over a
              page is a box a thumb cannot reach the bottom of. */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label={labels.title}
            onClick={(event) => {
              event.stopPropagation();
            }}
            className="bg-surface flex h-full w-full flex-col overflow-hidden sm:h-auto sm:max-h-[70vh] sm:max-w-[40rem] sm:rounded-[var(--radius-lg)] sm:shadow-[var(--shadow-float)]"
          >
            <div className="border-border flex items-center gap-3 border-b px-4">
              <Search className="text-ink-muted size-5 shrink-0" aria-hidden strokeWidth={1.5} />
              <input
                ref={field}
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    setActive((before) => Math.min(rows.length - 1, before + 1));
                  } else if (event.key === 'ArrowUp') {
                    event.preventDefault();
                    setActive((before) => Math.max(0, before - 1));
                  } else if (event.key === 'Enter') {
                    const row = rows[active];
                    if (row) {
                      event.preventDefault();
                      go(row.href);
                    }
                  }
                }}
                placeholder={labels.placeholder}
                aria-label={labels.title}
                className="text-ink placeholder:text-ink-muted min-h-14 w-full bg-transparent text-base outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                }}
                className="text-ink-muted hover:text-ink min-h-11 shrink-0 px-2 text-sm"
              >
                {labels.close}
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {rows.length ? (
                <ul>
                  {rows.map((row, index) => (
                    <li key={`${row.href}-${row.title}`}>
                      <button
                        type="button"
                        onClick={() => {
                          go(row.href);
                        }}
                        onMouseEnter={() => {
                          setActive(index);
                        }}
                        className={cn(
                          'flex w-full items-center gap-3 px-4 py-3 text-start',
                          index === active ? 'bg-surface-sunken' : '',
                        )}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="text-ink block truncate font-medium">{row.title}</span>
                          {row.note ? (
                            <span className="text-ink-body block truncate text-sm">{row.note}</span>
                          ) : null}
                        </span>
                        {index === active ? (
                          <CornerDownLeft
                            aria-hidden
                            strokeWidth={1.5}
                            className="text-ink-muted size-4 shrink-0"
                          />
                        ) : null}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-ink-body px-4 py-6 text-sm">
                  {value.trim().length >= 2 ? labels.empty : labels.hint}
                </p>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
