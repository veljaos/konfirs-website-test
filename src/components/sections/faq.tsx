import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Section, SectionHeading } from './section';
import type { LinkLike } from './types';

export interface FaqProps {
  variant?: 'accordion' | 'plain' | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  items: { question: string; answer: string; link?: LinkLike | null }[];
  anchor?: string | null;
  /** Vertical rhythm, from the admin: a short section takes less. */
  spacing?: 'normal' | 'tight' | 'loose' | null;
}

/**
 * The questions and answers of one page.
 *
 * One component on every host and every page: the same row height, the same
 * question size, the same mark on the open one. They are also emitted as
 * structured data by the page that holds this block; see lib/seo/json-ld.
 * The copy is the same either way.
 */
export function Faq({
  variant = 'accordion',
  eyebrow,
  heading,
  intro,
  items,
  anchor,
  spacing,
}: FaqProps) {
  return (
    <Section anchor={anchor} spacing={spacing ?? 'tight'}>
      {/*
       * One column, centred, about 760 px wide.
       *
       * Round seven put the heading in a left column and the questions in a
       * right one, which filled the screen and made every question a short
       * line in a narrow strip. Veljko's answer in 7b: a centred column,
       * the questions at a comfortable measure, less air around the block
       * and more between the questions themselves. A list of questions is
       * read, not scanned, and reading wants one column.
       */}
      <div className="mx-auto flex w-full max-w-[47.5rem] flex-col gap-8">
        <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
        <div>
          {variant === 'plain' ? (
            <dl className="flex flex-col gap-10">
              {items.map((item, index) => (
                <div key={`${String(index)}-${item.question}`}>
                  <dt className="text-lg font-medium">{item.question}</dt>
                  <dd className="mt-2 text-ink-body">
                    {item.answer}
                    <AnswerLink link={item.link} />
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <Accordion type="single" collapsible className="border-border border-t">
              {items.map((item, index) => (
                <AccordionItem key={`item-${String(index)}`} value={`item-${String(index)}`}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionContent>
                    {item.answer}
                    <AnswerLink link={item.link} />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>
      </div>
    </Section>
  );
}

/** Where an answer leads, when the answer is "yes, and here it is". */
function AnswerLink({ link }: { link?: LinkLike | null }) {
  if (!link?.label || !link.href) return null;
  return (
    <Link
      href={link.href}
      className="text-accent-text mt-2 inline-flex items-center gap-1 font-medium underline underline-offset-4 decoration-1 hover:no-underline"
    >
      {link.label}
      <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
    </Link>
  );
}
