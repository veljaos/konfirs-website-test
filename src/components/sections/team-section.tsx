import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Section, SectionHeading } from './section';
import { InView } from '@/components/motion/in-view';
import { Card } from '@/components/ui/card';
import { Asset } from '@/components/media/asset';
import { PORTRAITS, byName } from '@/lib/people';
import { cn } from '@/lib/cn';
import type { MediaLike } from './types';

export interface TeamMember {
  id: string | number;
  name: string;
  role?: string | null;
  licence?: string | null;
  bio?: string | null;
  titleMeans?: string | null;
  photo?: MediaLike | null;
  /** The person's own page. */
  href?: string | null;
}

/**
 * The people who do the work, with their faces.
 *
 * A photograph shows where one has been uploaded, then the ink portrait that
 * was drawn of the person, and for somebody new without either the card
 * draws the initials: a placeholder that reads as a placeholder. Never a stock photograph of
 * somebody who does not work here, and never a generated face.
 *
 * "Šta znači ovo zvanje?" is a disclosure rather than a paragraph. A reader
 * who knows what an ovlašćeni računovođa is does not need the sentence, and
 * one who does not needs it exactly once.
 */
export function TeamSection({
  eyebrow,
  heading,
  intro,
  people,
  labels,
  anchor,
  spacing,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  people: TeamMember[];
  labels: { titleMeans: string; licence: string };
  anchor?: string | null;
  spacing?: 'normal' | 'tight' | 'loose' | null;
}) {
  if (!people.length) return null;

  return (
    <Section anchor={anchor} spacing={spacing ?? 'normal'}>
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
      <InView className="motion-section mt-10 grid list-none gap-6 p-0 md:grid-cols-2 lg:grid-cols-3">
        {people.map((person) => (
          <Card
            key={person.id}
            as="article"
            size="lg"
            padding="lg"
            className="flex flex-col overflow-hidden"
          >
            {/*
              Three by four and never cropped, so the three portraits are one
              size, on white: they are ink on paper, and the paper has to
              read as paper on the dark theme too.
            */}
            <div className="border-border -mx-8 -mt-8 mb-6 flex aspect-[3/4] items-center justify-center overflow-hidden border-b bg-white">
              {person.photo?.url ? (
                <Image
                  src={person.photo.url}
                  alt={person.photo.alt ?? person.name}
                  width={person.photo.width ?? 600}
                  height={person.photo.height ?? 800}
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  className="h-full w-full object-cover"
                />
              ) : PORTRAITS[byName(person.name)] ? (
                <Asset code={PORTRAITS[byName(person.name)]!} className="h-full object-cover" />
              ) : (
                <Initials name={person.name} />
              )}
            </div>

            <h3 className="font-heading text-ink text-xl font-semibold">
              {person.href ? (
                <Link href={person.href} className="text-ink hover:text-accent-text no-underline">
                  {person.name}
                </Link>
              ) : (
                person.name
              )}
            </h3>
            {person.role ? <p className="text-ink-body mt-1">{person.role}</p> : null}
            {person.licence ? (
              <p className="text-ink-muted mt-0.5 text-sm">
                {labels.licence} <span className="tabular">{person.licence}</span>
              </p>
            ) : null}

            {person.bio ? <p className="text-ink-body mt-4 text-sm">{person.bio}</p> : null}

            {person.titleMeans ? (
              <details className="group border-border mt-auto border-t pt-4">
                <summary className="text-accent-text marker:content-none flex cursor-pointer list-none items-center gap-1.5 text-sm font-medium">
                  <span
                    aria-hidden
                    className="inline-block transition-transform group-open:rotate-90"
                  >
                    ›
                  </span>
                  {labels.titleMeans}
                </summary>
                <p className="text-ink-body mt-2 text-sm">{person.titleMeans}</p>
              </details>
            ) : null}
          </Card>
        ))}
      </InView>
    </Section>
  );
}

/**
 * The placeholder: two letters, drawn.
 *
 * A grey rectangle with a camera in it says "the picture failed to load".
 * Initials say "there is no picture yet", which is what is true, and they
 * are the person's own two letters rather than a silhouette of somebody
 * else.
 */
function Initials({ name, className }: { name: string; className?: string }) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.slice(0, 1).toLocaleUpperCase('sr-Latn'))
    .join('');

  return (
    <span
      aria-hidden
      className={cn(
        'font-heading text-ink-muted/60 flex h-full w-full items-center justify-center text-6xl font-semibold',
        className,
      )}
    >
      {letters}
    </span>
  );
}
