import * as React from 'react';
import { Asset, type Picture } from '@/components/media/asset';
import { InView } from '@/components/motion/in-view';
import { Section, SectionHeading } from './section';

export interface PersonLine {
  key: string;
  name: string;
  role?: string | null;
  /** What qualifies them, in a sentence or two. Absent until it is written. */
  note?: string | null;
}

/**
 * Who keeps the books: a photograph of people working beside the names and
 * licences in text.
 *
 * There are no portraits of Konfirs staff anywhere on these sites, and the
 * people in the photograph are never presented as the Konfirs team: the
 * picture is decorative, the names are the content.
 */
export function PeopleSection({
  eyebrow,
  heading,
  intro,
  assetCode,
  assetMedia,
  people,
  anchor,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  assetCode?: string | null;
  /** A picture chosen in the admin, which wins over the code. */
  assetMedia?: Picture | null;
  people: PersonLine[];
  anchor?: string | null;
}) {
  return (
    <Section anchor={anchor} spacing="loose">
      <div className="flex flex-wrap items-center gap-10 md:gap-14">
        {assetCode || assetMedia ? (
          <div className="flex min-w-0 flex-[1_1_480px] justify-center" aria-hidden>
            <Asset code={assetCode ?? ''} media={assetMedia} alt="" />
          </div>
        ) : null}
        <InView className="motion-section flex min-w-0 flex-[1_1_420px] flex-col gap-5">
          <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
          {people.length ? (
            <ul className="m-0 flex list-none flex-wrap gap-8 p-0 pt-2">
              {people.map((person) => (
                <li key={person.key} className="flex max-w-[28rem] flex-col gap-0.5">
                  <span className="text-lead text-ink font-semibold">{person.name}</span>
                  {person.role ? (
                    <span className="text-small text-ink-muted">{person.role}</span>
                  ) : null}
                  {person.note ? (
                    <span className="text-small text-ink-body pt-2">{person.note}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
        </InView>
      </div>
    </Section>
  );
}
