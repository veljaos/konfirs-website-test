import { Search } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * The one search box, wherever Znanje is read.
 *
 * It is a plain GET form on purpose: the query ends up in the address, so a
 * result page can be linked to and shared, the back button does what it
 * looks like it does, and it works before any JavaScript has loaded. There
 * is no client component here and no debounce: a person who is typing a
 * question wants to finish the question.
 */
export function SearchBox({
  action,
  term = '',
  label,
  placeholder,
  submit,
  autoFocus = false,
  className,
}: {
  /** Where the form goes. Normally `/pretraga` in the reader's language. */
  action: string;
  term?: string;
  label: string;
  placeholder: string;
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
        <Search className="text-ink-muted size-5 shrink-0" aria-hidden strokeWidth={1.5} />
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={term}
          placeholder={placeholder}
          autoFocus={autoFocus}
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
  );
}
