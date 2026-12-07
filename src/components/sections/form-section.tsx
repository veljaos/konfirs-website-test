import { LeadForm } from '@/components/forms/lead-form';
import { NewsletterForm } from '@/components/forms/newsletter-form';
import { Section, SectionHeading } from './section';
import { cn } from '@/lib/cn';
import { LEAD_KIND_META, type LeadKind } from '@/lib/forms/kinds';
import type { SiteKey } from '@/lib/site';

export interface FormSectionProps {
  variant?: 'inline' | 'boxed' | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  formKind: LeadKind;
  whatHappensNext?: string | null;
  site: SiteKey;
  anchor?: string | null;
}

/**
 * The form block. A questionnaire kind links to the questionnaire rather than
 * repeating five steps inside a page section; everything else is the short
 * form, which is the same component everywhere.
 */
export function FormSection({
  variant = 'inline',
  eyebrow,
  heading,
  intro,
  formKind,
  whatHappensNext,
  site,
  anchor,
}: FormSectionProps) {
  const meta = LEAD_KIND_META[formKind];

  const form =
    formKind === 'newsletter' ? (
      <NewsletterForm site={site} />
    ) : (
      <LeadForm
        kind={formKind}
        site={site}
        fields={meta.shape === 'questionnaire' ? ['company', 'pib', 'message'] : ['message']}
        whatHappensNext={whatHappensNext}
        offerNewsletter
      />
    );

  return (
    <Section anchor={anchor}>
      <div className="grid gap-10 md:grid-cols-2 md:gap-16">
        <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} className="mb-0" />
        <div
          className={cn(
            variant === 'boxed' &&
              'rounded-[var(--radius-lg)] border border-border bg-bg-raised p-6 shadow-[var(--shadow)] md:p-8',
          )}
        >
          {form}
        </div>
      </div>
    </Section>
  );
}
