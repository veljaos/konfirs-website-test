import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { GuidedForm } from '@/components/forms/guided-form';
import { LeadForm } from '@/components/forms/lead-form';
import { NewsletterForm } from '@/components/forms/newsletter-form';
import { Button } from '@/components/ui/button';
import { FORM_CARD, Section, SectionHeading } from './section';
import { cn } from '@/lib/cn';
import { guidedForm } from '@/lib/forms/guided.server';
import { LEAD_KIND_META, type LeadKind } from '@/lib/forms/kinds';
import type { Locale } from '@/lib/i18n/locales';
import { localePath, privacyUrl } from '@/lib/i18n/paths';
import { forReader } from '@/lib/request-context';
import { keptMonths, whatsApp } from '@/lib/payload/queries';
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
  /**
   * What the message box starts with, from the address. The configurator on
   * the pricing page sends the assembled package this way.
   */
  defaultMessage?: string;
  /** The heading in the middle and the form in one card under it. */
  centred?: boolean;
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
  defaultMessage,
  centred = false,
}: FormSectionProps) {
  const meta = LEAD_KIND_META[formKind];
  const t = await getTranslations('postCta');

  const questionnaire = localePath('/upitnik', locale);
  const href =
    meta.site === site
      ? `${questionnaire}?kind=${formKind}`
      : `${siteOrigin(meta.site)}${questionnaire}?kind=${formKind}`;

  const whatsapp = await whatsApp();

  const guided = meta.shape === 'short' ? await guidedForm(formKind, locale) : null;
  if (guided) {
    return (
      <Section anchor={anchor} spacing={spacing ?? 'normal'}>
        <div className="mx-auto grid max-w-3xl gap-8">
          <SectionHeading
            eyebrow={eyebrow}
            heading={heading}
            intro={intro}
            align="center"
            className="mb-0"
          />
          <div className={FORM_CARD}>
            <GuidedForm
              form={await forReader(guided, locale)}
              kind={formKind}
              site={site}
              locale={locale}
              privacyHref={privacyUrl(site)}
              keptMonths={await keptMonths()}
              whatHappensNext={whatHappensNext}
            />
          </div>
        </div>
      </Section>
    );
  }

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
        defaultMessage={defaultMessage}
        kind={formKind}
        whatsapp={whatsapp}
        keptMonths={await keptMonths()}
        site={site}
        fields={FIELDS[formKind] ?? ['message']}
        whatHappensNext={whatHappensNext}
        privacyHref={privacyUrl(site)}
        offerNewsletter
      />
    );

  return (
    <Section anchor={anchor} spacing={spacing ?? 'normal'}>
      <div
        className={
          centred ? 'mx-auto grid max-w-[44rem] gap-8' : 'grid gap-10 md:grid-cols-2 md:gap-16'
        }
      >
        <SectionHeading
          eyebrow={eyebrow}
          heading={heading}
          intro={intro}
          align={centred ? 'center' : 'start'}
          className="mb-0"
        />
        <div className={cn((centred || variant === 'boxed') && FORM_CARD, centred && 'w-full')}>
          {form}
        </div>
      </div>
    </Section>
  );
}

/**
 * Which fields a kind asks for beyond the name and the address.
 *
 * Most forms ask one thing: what is this about. These are about a firm,
 * and a kind that has a guided form in the admin uses this only while that
 * form is switched off.
 */
const FIELDS: Partial<Record<LeadKind, ('company' | 'pib' | 'message')[]>> = {
  likvidacija: ['company', 'pib', 'message'],
  predaja: ['company', 'message'],
  saradnja: ['company', 'message'],
  licenca: ['company', 'message'],
};
