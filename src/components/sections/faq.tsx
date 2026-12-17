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
}

/**
 * The questions and answers of one page.
 *
 * One component on every host and every page: the same row height, the same
 * question size, the same mark on the open one. They are also emitted as
 * structured data by the page that holds this block; see lib/seo/json-ld.
 * The copy is the same either way.
 */
export function Faq({ variant = 'accordion', eyebrow, heading, intro, items, anchor }: FaqProps) {
  return (
    <Section anchor={anchor}>
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
      {variant === 'plain' ? (
        <dl className="measure flex flex-col gap-8">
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
        <Accordion type="single" collapsible className="measure border-border mt-8 border-t">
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
