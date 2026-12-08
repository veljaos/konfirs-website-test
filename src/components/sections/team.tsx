import Image from 'next/image';
import { Section, SectionHeading } from './section';
import { cn } from '@/lib/cn';
import type { MediaLike } from './types';

export interface Person {
  id: string | number;
  name: string;
  title?: string | null;
  bio?: string | null;
  photo?: MediaLike | null;
  licenses?: { name: string; number?: string | null; issuer?: string | null }[] | null;
  linkedin?: string | null;
}

export interface TeamProps {
  variant?: 'cards' | 'list' | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  people: Person[];
  anchor?: string | null;
}

/** Real people, their licence, and one sentence a person would say out loud. */
export function Team({ variant = 'cards', eyebrow, heading, intro, people, anchor }: TeamProps) {
  return (
    <Section anchor={anchor}>
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
      <ul
        className={cn(
          variant === 'cards' ? 'grid gap-8 sm:grid-cols-2 lg:grid-cols-3' : 'flex flex-col gap-8',
        )}
      >
        {people.map((person) => (
          <li
            key={person.id}
            className={cn(
              'flex gap-4',
              variant === 'list' && 'border-b border-border pb-8 last:border-0',
            )}
          >
            {person.photo?.url ? (
              <Image
                src={person.photo.url}
                alt=""
                width={72}
                height={72}
                className="size-18 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span
                aria-hidden
                className="flex size-18 shrink-0 items-center justify-center rounded-full bg-surface-sunken font-heading text-xl text-ink-body"
              >
                {person.name.slice(0, 1)}
              </span>
            )}
            <div className="min-w-0">
              <h3 className="text-lg">{person.name}</h3>
              {person.title ? <p className="text-sm text-ink-body">{person.title}</p> : null}
              {person.licenses?.length ? (
                <p className="mt-1 text-xs text-ink-body">
                  {person.licenses
                    .map((licence) => [licence.name, licence.number].filter(Boolean).join(' '))
                    .join(' · ')}
                </p>
              ) : null}
              {person.bio ? <p className="mt-2 text-sm">{person.bio}</p> : null}
              {person.linkedin ? (
                <a
                  href={person.linkedin}
                  className="mt-2 inline-block text-sm text-accent underline underline-offset-4"
                  rel="noopener"
                >
                  LinkedIn
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
