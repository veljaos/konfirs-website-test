import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import type { LinkLike } from './types';

export interface CtaBandProps {
  variant?: 'band' | 'boxed' | 'inline' | null;
  heading: string;
  text?: string | null;
  primaryCta?: LinkLike | null;
  secondaryCta?: LinkLike | null;
  anchor?: string | null;
}

export function CtaBand({
  variant = 'band',
  heading,
  text,
  primaryCta,
  secondaryCta,
  anchor,
}: CtaBandProps) {
  const body = (
    <div
      className={cn(
        'flex flex-col gap-6',
        variant !== 'inline' && 'md:flex-row md:items-center md:justify-between',
      )}
    >
      <div className="measure">
        <h2 className="text-2xl md:text-3xl">{heading}</h2>
        {text ? (
          <p className={cn('mt-3', variant === 'band' ? 'opacity-90' : 'text-ink-body')}>{text}</p>
        ) : null}
      </div>
      {primaryCta?.label && primaryCta.href ? (
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
          <Button asChild size="hero" variant={variant === 'band' ? 'secondary' : 'primary'}>
            <a href={primaryCta.href}>{primaryCta.label}</a>
          </Button>
          {secondaryCta?.label && secondaryCta.href ? (
            <Button
              asChild
              variant="link"
              size="hero"
              className={variant === 'band' ? 'text-accent-ink' : ''}
            >
              <a href={secondaryCta.href}>{secondaryCta.label}</a>
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );

  if (variant === 'boxed') {
    return (
      <section id={anchor ?? undefined} className="py-12 md:py-16">
        <div className="container-site">
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-8 shadow-[var(--shadow)] md:p-12">
            {body}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id={anchor ?? undefined}
      className={cn(
        'py-12 md:py-16',
        variant === 'band' ? 'bg-accent text-accent-ink' : 'border-y border-border',
      )}
    >
      <div className="container-site">{body}</div>
    </section>
  );
}
