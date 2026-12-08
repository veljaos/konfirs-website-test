import { CardTitle } from './card-title';
import { Section, SectionHeading } from './section';
import { cn } from '@/lib/cn';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { serves } from '@/lib/routes';
import type { SiteKey } from '@/lib/site';

export interface CaseStudyCard {
  id: string | number;
  title: string;
  slug: string;
  company?: string | null;
  industry?: string | null;
  problem: string;
  numbers?: { label: string; value: string }[] | null;
}

export interface CaseStudyListProps {
  variant?: 'cards' | 'list' | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  caseStudies: CaseStudyCard[];
  locale: Locale;
  site: SiteKey;
  basePath?: string;
  anchor?: string | null;
}

export function CaseStudyList({
  variant = 'cards',
  eyebrow,
  heading,
  intro,
  caseStudies,
  locale,
  site,
  basePath = '/studije',
  anchor,
}: CaseStudyListProps) {
  // A case study has a page of its own only on a host that serves the route.
  // Insights keeps one study on its report-examples page and has no studies
  // section, so there the title is read rather than followed: a card that
  // links to a 404 is worse than a card that does not link.
  const linked = serves(site, 'studije');

  return (
    <Section anchor={anchor}>
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
      <ul className={cn(variant === 'cards' ? 'grid gap-6 md:grid-cols-3' : 'flex flex-col gap-8')}>
        {caseStudies.map((study) => (
          <li
            key={study.id}
            className={cn(
              variant === 'cards'
                ? 'flex flex-col rounded-[var(--radius)] border border-border bg-surface p-6'
                : 'border-b border-border pb-8 last:border-0',
            )}
          >
            <p className="text-xs uppercase tracking-wide text-ink-body">
              {[study.company, study.industry].filter(Boolean).join(' · ')}
            </p>
            <CardTitle level={heading ? 3 : 2} className="mt-2 text-lg">
              {linked ? (
                <a
                  href={localePath(`${basePath}/${study.slug}`, locale)}
                  className="hover:text-accent-text"
                >
                  {study.title}
                </a>
              ) : (
                study.title
              )}
            </CardTitle>
            <p className="mt-2 text-sm text-ink-body">{study.problem}</p>
            {study.numbers?.length ? (
              <dl className="mt-4 flex flex-wrap gap-6">
                {study.numbers.slice(0, 2).map((number, index) => (
                  <div key={`${String(index)}-${number.label}`}>
                    <dd className="font-heading text-xl tabular">{number.value}</dd>
                    <dt className="text-xs text-ink-body">{number.label}</dt>
                  </div>
                ))}
              </dl>
            ) : null}
          </li>
        ))}
      </ul>
    </Section>
  );
}
