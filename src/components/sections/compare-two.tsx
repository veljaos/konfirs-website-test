import * as React from 'react';
import { InView } from '@/components/motion/in-view';
import { Card } from '@/components/ui/card';
import { Section, SectionHeading } from './section';

export interface CompareRow {
  key: string;
  label: string;
  value?: string | null;
}

/**
 * The same figures twice: the statement as it arrives from the bookkeeping,
 * and the same thing written for the person who has to decide something.
 * The right column is the one with the accent border, because it is the
 * argument the page is making.
 */
export function CompareTwo({
  eyebrow,
  heading,
  intro,
  left,
  right,
  anchor,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  left: { title: string; rows: CompareRow[] };
  right: { title: string; lines: { key: string; text: string }[] };
  anchor?: string | null;
}) {
  return (
    <Section anchor={anchor}>
      <SectionHeading
        eyebrow={eyebrow}
        heading={heading}
        intro={intro}
        className="mb-10 md:mb-12"
      />
      <InView className="motion-section grid gap-5 md:grid-cols-2">
        <Card as="article" size="lg" padding="lg" className="flex flex-col gap-4">
          <h3 className="text-small text-ink-muted font-semibold">{left.title}</h3>
          <dl className="m-0 flex flex-col gap-2.5 [font-variant-numeric:tabular-nums]">
            {left.rows.map((row) => (
              <div key={row.key} className="text-caption text-ink-muted flex justify-between gap-4">
                <dt>{row.label}</dt>
                <dd className="m-0">{row.value}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card
          as="article"
          size="lg"
          padding="lg"
          className="border-accent flex flex-col gap-4 border-2"
        >
          <h3 className="label">{right.title}</h3>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {right.lines.map((line) => (
              <li key={line.key} className="text-body text-ink-body">
                {line.text}
              </li>
            ))}
          </ul>
        </Card>
      </InView>
    </Section>
  );
}
