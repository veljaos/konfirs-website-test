import * as React from 'react';
import { cn } from '@/lib/cn';
import { Badge } from '@/components/ui/badge';
import type { Amounts, PriceWords } from '@/lib/prices/words';

export interface PriceLabels {
  net: string;
  gross: string;
  trial: string;
  client: string;
}

/** The labels, from the reader's catalogue. */
export const priceLabels = (t: (key: string) => string): PriceLabels => ({
  net: t('prices.net'),
  gross: t('prices.gross'),
  trial: t('prices.trial'),
  client: t('prices.client'),
});

/**
 * One figure, twice: without VAT for a company and with it for a person.
 * The style sheet shows one of them, by `data-buyer` on the page.
 */
export function Amount({
  value,
  labels,
  tax = true,
  taxClassName,
}: {
  value: Amounts;
  labels: Pick<PriceLabels, 'net' | 'gross'>;
  /** Whether "bez PDV-a" stands beside it. A table says it once, above. */
  tax?: boolean;
  taxClassName?: string;
}) {
  if (value.gross === null) return <>{value.net}</>;
  const note = (text: string) =>
    tax ? (
      <>
        {' '}
        <span className={cn('text-small text-ink-muted font-normal tracking-normal', taxClassName)}>
          {text}
        </span>
      </>
    ) : null;
  return (
    <>
      <span data-for="company">
        <span className="whitespace-nowrap">{value.net}</span>
        {note(labels.net)}
      </span>
      <span data-for="person">
        <span className="whitespace-nowrap">{value.gross}</span>
        {note(labels.gross)}
      </span>
    </>
  );
}

export function TrialMark({ children }: { children: React.ReactNode }) {
  return (
    <Badge tone="warning" data-trial>
      {children}
    </Badge>
  );
}

/** The price of a package or of a training, with everything that belongs to it. */
export function Price({
  price,
  labels,
  size = 'lg',
  as: Tag = 'p',
  className,
}: {
  price: PriceWords;
  labels: PriceLabels;
  size?: 'lg' | 'sm';
  /** `span` inside a label, where a paragraph may not stand. */
  as?: 'p' | 'span';
  className?: string;
}) {
  const Box = Tag === 'p' ? 'div' : 'span';
  const large = Boolean(price.amount) && size === 'lg';
  return (
    <Box className={cn('flex flex-col gap-1', className)}>
      {large ? (
        <>
          {/* The figure alone on its line and what it means under it. Beside
              it, "bez PDV-a" fell to a line of its own in a narrow card. */}
          <Tag className="font-heading text-ink text-h2 [letter-spacing:var(--tracking-stat)] [line-height:1.1] font-semibold tabular-nums">
            <Amount value={price.regular} labels={labels} tax={false} />
          </Tag>
          <Tag className="text-small text-ink-muted flex flex-wrap items-center gap-x-2 gap-y-1">
            {price.regular.gross === null ? (
              price.per
            ) : (
              <>
                <span data-for="company">{[labels.net, price.per].filter(Boolean).join(', ')}</span>
                <span data-for="person">
                  {[labels.gross, price.per].filter(Boolean).join(', ')}
                </span>
              </>
            )}
            {price.trial ? <TrialMark>{labels.trial}</TrialMark> : null}
          </Tag>
        </>
      ) : (
        <Tag className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-heading text-ink text-h3 font-semibold tabular-nums">
            <Amount value={price.regular} labels={labels} />
          </span>
          {price.per ? <span className="text-small text-ink-muted">{price.per}</span> : null}
          {price.trial ? <TrialMark>{labels.trial}</TrialMark> : null}
        </Tag>
      )}
      {price.client ? (
        <Tag className="text-small text-ink-body tabular-nums">
          {labels.client}{' '}
          <span className="text-ink font-medium">
            <Amount value={price.client} labels={labels} taxClassName="text-ink-muted" />
          </span>
        </Tag>
      ) : null}
      {price.clientFree ? <Tag className="text-small text-ink-body">{price.clientFree}</Tag> : null}
      {price.until ? <Tag className="text-small text-ink-body">{price.until}</Tag> : null}
    </Box>
  );
}
