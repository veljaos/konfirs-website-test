import { Search } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ClearField } from './clear-field';

/**
 * The one search box, wherever Znanje is read.
 *
 * It is a plain GET form on purpose: the query ends up in the address, so a
 * result page can be linked to and shared, the back button does what it
 * looks like it does, and it works before any JavaScript has loaded. There
 * is no debounce: a person who is typing a question wants to finish the
 * question.
 *
 * On a phone the submit button is the magnifier alone. Spelled out it took
 * half the width of the field, which left the placeholder cut off in the
 * middle of a word, and the field is what somebody came to type in.
 */
export function SearchBox({
  action,
  term = '',
  label,
  placeholder,
  shortPlaceholder,
  submit,
  autoFocus = false,
  className,
}: {
  /** Where the form goes. Normally `/pretraga` in the reader's language. */
  action: string;
  term?: string;
  label: string;
  placeholder: string;
  /** The phone's placeholder: short enough to be read whole. */
  shortPlaceholder?: string;
  submit: string;
  autoFocus?: boolean;
  className?: string;
}) {
  return (
    <form action={action} method="get" className={cn('w-full max-w-2xl', className)} role="search">
      <label htmlFor="q" className="sr-only">
        {label}
      </label>
      <div className="border-border-control bg-surface focus-within:border-accent focus-within:ring-accent/20 flex items-center gap-2 rounded-[var(--radius)] border ps-4 transition-colors focus-within:ring-4">
        {/* One magnifier per field. On a phone it is the button on the
            right, so the decorative one on the left comes off. */}
        <Search
          className="text-ink-muted hidden size-5 shrink-0 sm:block"
          aria-hidden
          strokeWidth={1.5}
        />
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={term}
          // The short one is what the server renders, so the first paint
          // on a phone is right; `ClearField` puts the long one back from
          // `sm` up.
          placeholder={shortPlaceholder ?? placeholder}
          autoFocus={autoFocus}
          className="search-field text-ink placeholder:text-ink-muted min-h-13 w-full bg-transparent text-base outline-none"
        />
        <ClearField
          target="q"
          label={label}
          widePlaceholder={shortPlaceholder ? placeholder : undefined}
        />
        <button
          type="submit"
          aria-label={submit}
          className="bg-accent text-accent-ink m-1.5 flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] px-3 font-medium sm:min-h-10 sm:px-5"
        >
          <Search className="size-5 sm:hidden" aria-hidden strokeWidth={2} />
          <span className="hidden sm:inline" aria-hidden>
            {submit}
          </span>
        </button>
      </div>
    </form>
  );
}
