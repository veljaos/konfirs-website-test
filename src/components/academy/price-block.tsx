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
  /**
   * The gross line, already written out: "12.000 RSD sa PDV-om".
   *
   * It used to be the amount alone, with the component putting it into the
   * sentence itself by replacing `{amount}`. The sentence came from
   * `t('priceWithVat')` called with no values, and next-intl answers such a
   * call with the key, so the page printed `academy.priceWithVat`. A
   * translation with a value in it belongs where the value is.
   */
  gross?: string | null;
  free?: boolean;
  onRequest?: boolean;
  labels: { free: string; onRequest: string };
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
        <p className="text-ink-muted mt-0.5 text-sm tabular-nums whitespace-nowrap">{gross}</p>
      ) : null}
    </div>
  );
}
