import { cn } from '@/lib/cn';

export interface Share {
  /** What this part is: "Zaposlenom", "Porez", "Doprinosi". */
  label: string;
  amount: number;
  /** A token name from the theme, so the bar is drawn in the site's colours. */
  tone: 'accent' | 'warning' | 'muted';
}

/**
 * Where a gross salary goes, as one bar.
 *
 * Seven rows of figures answer "how much is the tax" and not "how much of
 * this does anybody actually get", which is the question somebody opening
 * this calculator is really asking. The bar answers it in one look.
 *
 * Each part is labelled in text with its amount and its share, under the
 * bar, because colour alone is not a label: a reader who cannot tell the
 * segments apart reads exactly the same thing.
 */
export function ProportionBar({
  shares,
  total,
  label,
  formatAmount,
  formatPercent,
}: {
  shares: Share[];
  total: number;
  /** What the whole bar is: "Ukupan trošak poslodavca". */
  label: string;
  formatAmount: (amount: number) => string;
  formatPercent: (share: number) => string;
}) {
  const sum = total > 0 ? total : shares.reduce((out, share) => out + share.amount, 0);
  if (sum <= 0) return null;

  const tones = {
    accent: 'bg-accent',
    warning: 'bg-warning',
    muted: 'bg-ink-muted',
  } as const;

  return (
    <div className="mt-4">
      <p className="text-ink-body text-xs font-semibold tracking-wide uppercase">{label}</p>
      <div
        className="bg-surface-sunken mt-2 flex h-3 overflow-hidden rounded-full"
        role="img"
        aria-label={shares
          .map((share) => `${share.label}: ${formatAmount(share.amount)}`)
          .join(', ')}
      >
        {shares.map((share) => (
          <span
            key={share.label}
            className={cn('block h-full', tones[share.tone])}
            style={{ width: `${String(Math.max(0, (share.amount / sum) * 100))}%` }}
          />
        ))}
      </div>
      <dl className="mt-3 flex flex-col gap-1 text-sm">
        {shares.map((share) => (
          <div key={share.label} className="flex items-baseline justify-between gap-3">
            <dt className="text-ink-body flex items-center gap-2">
              <span
                aria-hidden
                className={cn('inline-block size-2 shrink-0 rounded-full', tones[share.tone])}
              />
              {share.label}
            </dt>
            <dd className="tabular text-ink" data-numeric>
              {formatAmount(share.amount)} · {formatPercent((share.amount / sum) * 100)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
