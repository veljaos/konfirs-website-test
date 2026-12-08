import Image from 'next/image';
import { Section, SectionHeading } from './section';
import { cn } from '@/lib/cn';
import type { MediaLike } from './types';

export interface Testimonial {
  id: string | number;
  company: string;
  person: string;
  role?: string | null;
  industry?: string | null;
  quote: string;
  photo?: MediaLike | null;
  logo?: MediaLike | null;
}

export interface ProofProps {
  variant?: 'single' | 'grid' | 'quoteWithLogo' | null;
  eyebrow?: string | null;
  heading?: string | null;
  testimonials: Testimonial[];
  anchor?: string | null;
}

/** A quote with nobody's name on it is not proof, so the name is required. */
export function Proof({ variant = 'single', eyebrow, heading, testimonials, anchor }: ProofProps) {
  if (!testimonials.length) return null;

  return (
    <Section anchor={anchor} tone="sunken">
      <SectionHeading eyebrow={eyebrow} heading={heading} />
      <ul
        className={cn(
          variant === 'grid' ? 'grid gap-8 md:grid-cols-2 lg:grid-cols-3' : 'flex flex-col gap-10',
        )}
      >
        {(variant === 'single' ? testimonials.slice(0, 1) : testimonials).map((item) => (
          <li key={item.id} className={cn(variant === 'single' && 'measure')}>
            <figure>
              <blockquote
                className={cn(
                  'border-s-2 border-accent ps-5',
                  variant === 'single' ? 'text-xl md:text-2xl' : 'text-base',
                )}
              >
                <p>{item.quote}</p>
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-3 ps-5 text-sm">
                {item.photo?.url ? (
                  <Image
                    src={item.photo.url}
                    alt=""
                    width={40}
                    height={40}
                    className="size-10 rounded-full object-cover"
                  />
                ) : null}
                <span>
                  <span className="font-medium">{item.person}</span>
                  {item.role ? <span className="text-ink-body">, {item.role}</span> : null}
                  <span className="block text-ink-body">
                    {item.company}
                    {item.industry ? ` · ${item.industry}` : ''}
                  </span>
                </span>
                {variant === 'quoteWithLogo' && item.logo?.url ? (
                  <Image
                    src={item.logo.url}
                    alt={item.company}
                    width={96}
                    height={32}
                    className="ms-auto h-8 w-auto opacity-70 grayscale"
                  />
                ) : null}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
