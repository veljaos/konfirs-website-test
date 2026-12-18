import * as React from 'react';
import { InView } from '@/components/motion/in-view';
import { Section, SectionHeading, SectionNote } from './section';

export interface ProcessStep {
  id?: string | number;
  when: string;
  title: string;
  youGive?: string | null;
  weDo: string;
}

/**
 * A process, week by week, under one drawn line.
 *
 * It is the LINIJA drawing made out of rows: the same green line and the
 * same filled nodes, but as many of them as the editor wrote. The line is
 * drawn as elements rather than as an SVG path, so a node and the line
 * between two nodes always meet exactly, whatever the column width and
 * however many steps there are.
 *
 * The line grows from left to right once, when the section comes into view,
 * a step at a time. Nothing hangs off anything but the `in-view` class, so a
 * page without JavaScript, a crawler, and a reader who asked for less motion
 * all see the finished drawing. The line itself is `aria-hidden`: it says
 * nothing the rows under it do not say.
 */
export function ProcessLine({
  eyebrow,
  heading,
  intro,
  steps,
  cost,
  costLabel,
  youLabel,
  usLabel,
  note,
  anchor,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  steps: ProcessStep[];
  cost?: string | null;
  /** "Koliko košta", in the reader's language. */
  costLabel: string;
  /** "Vi dajete" and "Mi radimo", in the reader's language. */
  youLabel: string;
  usLabel: string;
  note?: string | null;
  anchor?: string | null;
}) {
  if (!steps.length) return null;

  return (
    <Section anchor={anchor} tone="sunken">
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />

      <InView
        as="ol"
        threshold={0.25}
        className="process-line mt-10 grid gap-y-8 md:grid-cols-[repeat(auto-fit,minmax(0,1fr))] md:gap-x-6"
      >
        {steps.map((step, index) => (
          <li
            key={String(step.id ?? `${step.when}-${index}`)}
            className="flex flex-col gap-2"
            style={{ '--step': String(index) } as React.CSSProperties}
          >
            <p className="flex items-center gap-3">
              <span
                className="process-node bg-accent text-accent-ink font-heading tabular flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
                aria-hidden
              >
                {index + 1}
              </span>
              <span className="text-accent-text text-sm font-medium md:hidden">{step.when}</span>
              {index < steps.length - 1 ? (
                <span
                  className="process-rail bg-accent hidden h-[2px] flex-1 rounded-full md:me-[-1.5rem] md:block"
                  aria-hidden
                />
              ) : null}
            </p>
            <p className="text-accent-text hidden text-sm font-medium md:block">{step.when}</p>
            <h3 className="font-heading text-lg font-semibold">{step.title}</h3>
            {step.youGive ? (
              <p className="text-sm">
                <span className="text-ink-muted block text-xs font-semibold tracking-wide uppercase">
                  {youLabel}
                </span>
                <span className="text-ink-body">{step.youGive}</span>
              </p>
            ) : null}
            <p className="text-sm">
              <span className="text-ink-muted block text-xs font-semibold tracking-wide uppercase">
                {usLabel}
              </span>
              <span className="text-ink-body">{step.weDo}</span>
            </p>
          </li>
        ))}
      </InView>

      {cost ? (
        <p className="border-border bg-surface mt-10 depth-rest rounded-[var(--radius-lg)] border p-5">
          <span className="text-ink-muted block text-xs font-semibold tracking-wide uppercase">
            {costLabel}
          </span>
          <span className="text-ink mt-1 block">{cost}</span>
        </p>
      ) : null}
      {note ? <SectionNote>{note}</SectionNote> : null}
    </Section>
  );
}
