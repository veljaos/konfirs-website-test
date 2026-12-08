import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Section, SectionHeading } from './section';

export interface FaqProps {
  variant?: 'accordion' | 'plain' | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  items: { question: string; answer: string }[];
  anchor?: string | null;
}

/**
 * The questions are also emitted as structured data by the page that holds
 * this block; see lib/seo/json-ld. The copy is the same either way.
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
              <dd className="mt-2 text-ink-body">{item.answer}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <Accordion type="single" collapsible className="measure border-t border-border">
          {items.map((item, index) => (
            <AccordionItem key={`item-${String(index)}`} value={`item-${String(index)}`}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </Section>
  );
}
