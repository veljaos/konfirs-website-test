import * as React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';
import type { LinkLike } from './types';

/**
 * A call to action out of a Payload group. A link with no label or no
 * address renders nothing at all, which is how a section that is not ready
 * to promise anything stays honest: the button is absent, not dead.
 */
export function Action({
  cta,
  variant = 'primary',
  size = 'md',
  arrow = true,
  block = false,
  className,
}: {
  cta?: LinkLike | null;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  arrow?: boolean;
  block?: boolean;
  className?: string;
}) {
  if (!cta?.label || !cta.href) return null;
  return (
    <Button asChild variant={variant} size={size} block={block} className={className}>
      <Link href={cta.href}>
        {cta.label}
        {arrow ? <ArrowRight aria-hidden strokeWidth={1.5} /> : null}
      </Link>
    </Button>
  );
}
