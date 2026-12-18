import { Calculator } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { CalculatorRuntime } from '@/components/calculators/registry';
import { Section, SectionHeading } from './section';
import { isCalculatorKind } from '@/lib/calculators/kinds';
import type { YearParameters } from '@/lib/calculators/parameters';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';

export interface CalculatorEmbedProps {
  variant?: 'embedded' | 'feature' | 'linked' | null;
  heading?: string | null;
  intro?: string | null;
  calculator: { kind: string; name: string; slug: string; description: string } | null;
  parameters: YearParameters;
  locale: Locale;
  anchor?: string | null;
  /** Questions about this one calculation, shown under the feature band. */
  questions?: { question: string; answer: string }[];
}

export function CalculatorEmbed({
  variant = 'embedded',
  heading,
  intro,
  calculator,
  parameters,
  locale,
  anchor,
  questions = [],
}: CalculatorEmbedProps) {
  if (!calculator || !isCalculatorKind(calculator.kind)) return null;

  if (variant === 'linked') {
    return (
      <Section anchor={anchor} spacing="tight">
        <a
          href={localePath(`/kalkulatori/${calculator.slug}`, locale)}
          className="flex items-start gap-4 rounded-[var(--radius-lg)] border border-border bg-surface p-6 transition-colors hover:border-accent"
        >
          <span className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-text">
            <Calculator className="size-5" aria-hidden />
          </span>
          <span>
            <span className="block font-heading text-lg">{heading ?? calculator.name}</span>
            <span className="mt-1 block text-sm text-ink-body">
              {intro ?? calculator.description}
            </span>
          </span>
        </a>
      </Section>
    );
  }

  /**
   * The feature band: a calculator a page is partly about, rather than one
   * more section on it. It gets a band of its own, the calculator in a card,
   * and its own questions under it, because a reader who has just seen the
   * figure asks about that figure and not about the page.
   */
  if (variant === 'feature') {
    return (
      <Section anchor={anchor} tone="sunken">
        <SectionHeading
          heading={heading ?? calculator.name}
          intro={intro ?? calculator.description}
        />
        <div className="border-border bg-surface mt-8 rounded-[var(--radius-lg)] border p-5 shadow-[var(--shadow-card)] md:p-8">
          <CalculatorRuntime
            kind={calculator.kind}
            parameters={parameters}
            questionnaireHref={localePath('/upitnik', locale)}
          />
        </div>
        {questions.length ? (
          <Accordion type="single" collapsible className="measure border-border mt-10 border-t">
            {questions.map((item, index) => (
              <AccordionItem key={`q-${String(index)}`} value={`q-${String(index)}`}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : null}
      </Section>
    );
  }

  return (
    <Section anchor={anchor}>
      <SectionHeading
        heading={heading ?? calculator.name}
        intro={intro ?? calculator.description}
      />
      <CalculatorRuntime
        kind={calculator.kind}
        parameters={parameters}
        questionnaireHref={localePath('/upitnik', locale)}
      />
    </Section>
  );
}
