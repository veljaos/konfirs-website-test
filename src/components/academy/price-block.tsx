import { cn } from '@/lib/cn';

/**
 * What a training costs, said once and the same way everywhere.
 *
 * The net price is what a company compares, so it is the big number; the
 * gross is what leaves the account, so it is underneath, small and grey.
 * They used to be on one line separated by a dot, which read as one price
 * with something odd in the middle of it.
 */
export function PriceBlock({
  net,
  gross,
  free,
  onRequest,
  labels,
  className,
}: {
  net?: string;
  gross?: string | null;
  free?: boolean;
  onRequest?: boolean;
  labels: { free: string; onRequest: string; withVat: string };
  className?: string;
}) {
  if (free) {
    return <p className={cn('font-heading text-2xl font-semibold', className)}>{labels.free}</p>;
  }
  if (onRequest || !net) {
    return <p className={cn('text-ink-body text-lg', className)}>{labels.onRequest}</p>;
  }

  return (
    <div className={className}>
      <p className="font-heading text-2xl font-semibold tabular-nums whitespace-nowrap">{net}</p>
      {gross ? (
        <p className="text-ink-muted mt-0.5 text-sm tabular-nums whitespace-nowrap">
          {labels.withVat.replace('{amount}', gross)}
        </p>
      ) : null}
    </div>
  );
}
