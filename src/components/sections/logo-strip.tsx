import Image from 'next/image';
import { Section, SectionHeading } from './section';
import { cn } from '@/lib/cn';
import type { MediaLike } from './types';

export interface LogoStripProps {
  variant?: 'static' | 'grid' | null;
  heading?: string | null;
  logos: { name: string; image?: MediaLike | null }[];
  anchor?: string | null;
}

/** Still, always. A strip that scrolls by itself is a strip nobody reads. */
export function LogoStrip({ variant = 'static', heading, logos, anchor }: LogoStripProps) {
  return (
    <Section anchor={anchor} spacing="tight">
      <SectionHeading heading={heading} level={3} align="center" />
      <ul
        className={cn(
          'flex flex-wrap items-center justify-center gap-x-12 gap-y-8',
          variant === 'grid' && 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
        )}
      >
        {logos.map((logo) => (
          <li key={logo.name} className="flex items-center justify-center">
            {logo.image?.url ? (
              <Image
                src={logo.image.url}
                alt={logo.name}
                width={logo.image.width ?? 160}
                height={logo.image.height ?? 48}
                className="h-8 w-auto opacity-70 grayscale"
              />
            ) : (
              <span className="text-sm text-ink-body">{logo.name}</span>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}
