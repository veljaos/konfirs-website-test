import { Calculator } from 'lucide-react';
import { CalculatorRuntime } from '@/components/calculators/registry';
import { Section, SectionHeading } from './section';
import { isCalculatorKind } from '@/lib/calculators/kinds';
import type { YearParameters } from '@/lib/calculators/parameters';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';

export interface CalculatorEmbedProps {
  variant?: 'embedded' | 'linked' | null;
  heading?: string | null;
  intro?: string | null;
  calculator: { kind: string; name: string; slug: string; description: string } | null;
  parameters: YearParameters;
  locale: Locale;
  anchor?: string | null;
}

export function CalculatorEmbed({
  variant = 'embedded',
  heading,
  intro,
  calculator,
  parameters,
  locale,
  anchor,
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

  return (
    <Section anchor={anchor}>
      <SectionHeading
        heading={heading ?? calculator.name}
        intro={intro ?? calculator.description}
      />
      <CalculatorRuntime kind={calculator.kind} parameters={parameters} />
    </Section>
  );
}
