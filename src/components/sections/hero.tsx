import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import type { MediaLike } from './types';

export interface HeroProps {
  variant?: 'text' | 'image' | 'calculator' | null;
  eyebrow?: string | null;
  heading: string;
  lead?: string | null;
  primaryCta?: { label?: string | null; href?: string | null } | null;
  secondaryCta?: { label?: string | null; href?: string | null } | null;
  proofLine?: string | null;
  image?: MediaLike | null;
  /** Rendered in the calculator variant, beside the words. */
  aside?: React.ReactNode;
}

/**
 * The first screen. Nothing here animates and nothing here is lazy: the
 * largest element is the heading, which is text the server already sent.
 */
export function Hero({
  variant = 'text',
  eyebrow,
  heading,
  lead,
  primaryCta,
  secondaryCta,
  proofLine,
  image,
  aside,
}: HeroProps) {
  const twoColumn = variant === 'image' || variant === 'calculator';

  return (
    <section className="border-b border-border">
      <div
        className={cn(
          'container-site grid gap-10 py-12 md:py-20',
          twoColumn ? 'md:grid-cols-2 md:items-center md:gap-16' : '',
        )}
      >
        <div className={twoColumn ? '' : 'measure'}>
          {eyebrow ? (
            <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-accent">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="text-4xl md:text-5xl">{heading}</h1>
          {lead ? <p className="mt-6 text-lg text-ink-body md:text-xl">{lead}</p> : null}

          {primaryCta?.label && primaryCta.href ? (
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="hero">
                <a href={primaryCta.href}>{primaryCta.label}</a>
              </Button>
              {secondaryCta?.label && secondaryCta.href ? (
                <Button asChild variant="link" size="hero">
                  <a href={secondaryCta.href}>{secondaryCta.label}</a>
                </Button>
              ) : null}
            </div>
          ) : null}

          {proofLine ? (
            <p className="mt-8 border-s-2 border-accent ps-4 text-sm text-ink-body">{proofLine}</p>
          ) : null}
        </div>

        {variant === 'image' && image?.url ? (
          <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-lg)] border border-border">
            <Image
              src={image.url}
              alt={image.alt ?? ''}
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        ) : null}

        {variant === 'calculator' && aside ? <div>{aside}</div> : null}
      </div>
    </section>
  );
}
