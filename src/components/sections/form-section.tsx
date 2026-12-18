import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { LeadForm } from '@/components/forms/lead-form';
import { NewsletterForm } from '@/components/forms/newsletter-form';
import { Button } from '@/components/ui/button';
import { Section, SectionHeading } from './section';
import { cn } from '@/lib/cn';
import { LEAD_KIND_META, type LeadKind } from '@/lib/forms/kinds';
import type { Locale } from '@/lib/i18n/locales';
import { localePath, privacyUrl } from '@/lib/i18n/paths';
import { siteOrigin, type SiteKey } from '@/lib/site';

export interface FormSectionProps {
  variant?: 'inline' | 'boxed' | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  formKind: LeadKind;
  whatHappensNext?: string | null;
  site: SiteKey;
  locale: Locale;
  anchor?: string | null;
  /** Vertical rhythm, from the admin: a short section takes less. */
  spacing?: 'normal' | 'tight' | 'loose' | null;
}

/**
 * The form block.
 *
 * A questionnaire kind links to /upitnik rather than repeating five steps
 * inside a page section: one questionnaire, one place it is maintained, and
 * an entry point that says which door the visitor came through. Everything
 * else is the short form, with the upload area when the kind takes documents.
 */
export async function FormSection({
  variant = 'inline',
  eyebrow,
  heading,
  intro,
  formKind,
  whatHappensNext,
  site,
  locale,
  anchor,
  spacing,
}: FormSectionProps) {
  const meta = LEAD_KIND_META[formKind];
  const t = await getTranslations('postCta');

  const questionnaire = localePath('/upitnik', locale);
  const href =
    meta.site === site
      ? `${questionnaire}?kind=${formKind}`
      : `${siteOrigin(meta.site)}${questionnaire}?kind=${formKind}`;

  const form =
    formKind === 'newsletter' ? (
      <NewsletterForm site={site} />
    ) : meta.shape === 'questionnaire' ? (
      <div className="flex flex-col gap-4">
        <p className="text-ink-body">{t('intakeText')}</p>
        <Button asChild size="hero" className="self-start">
          <Link href={href}>{t('intakeLabel')}</Link>
        </Button>
      </div>
    ) : (
      <LeadForm
        kind={formKind}
        site={site}
        fields={['message']}
        whatHappensNext={whatHappensNext}
        privacyHref={privacyUrl(site, locale)}
        offerNewsletter
      />
    );

  return (
    <Section anchor={anchor} spacing={spacing ?? 'normal'}>
      <div className="grid gap-10 md:grid-cols-2 md:gap-16">
        <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} className="mb-0" />
        <div
          className={cn(
            variant === 'boxed' &&
              'rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-[var(--shadow)] md:p-8',
          )}
        >
          {form}
        </div>
      </div>
    </Section>
  );
}
