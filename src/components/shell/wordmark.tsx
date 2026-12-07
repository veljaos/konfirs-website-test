import { cn } from '@/lib/cn';
import type { SiteKey } from '@/lib/site';

/**
 * The wordmark. Veljko's files replace this: for Konfirs, two linked rings in
 * place of the "O", either as part of the word or alone, never both at once.
 * Until then the word is set in the heading face and the symbol slot is
 * marked so nobody mistakes it for finished artwork.
 */
export function Wordmark({
  site,
  name,
  className,
}: {
  site: SiteKey;
  name: string;
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-baseline gap-2', className)}>
      <span
        aria-hidden
        data-placeholder="konfirs-symbol"
        className="relative inline-block size-5 translate-y-0.5"
        title="Placeholder symbol. Replace with the supplied mark."
      >
        <span className="absolute inset-y-0 start-0 w-3.5 rounded-full border-2 border-current" />
        <span className="absolute inset-y-0 end-0 w-3.5 rounded-full border-2 border-current opacity-60" />
      </span>
      <span className="font-heading text-xl font-semibold tracking-tight whitespace-nowrap">
        {name}
      </span>
      {site === 'liro' ? <span className="sr-only">Liro Business Apps</span> : null}
    </span>
  );
}
