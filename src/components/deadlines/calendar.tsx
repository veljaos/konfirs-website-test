import { CalendarDays, ExternalLink } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Section, SectionHeading } from '@/components/sections/section';
import type { DeadlineOccurrence, DeadlineProfile } from '@/lib/deadlines';
import { byMonth, DEADLINE_PROFILES } from '@/lib/deadlines';
import { monthName } from '@/lib/i18n/months';

export interface CalendarLabels {
  title: string;
  lead: string;
  holidayNote: string;
  profileLabel: string;
  profileAll: string;
  profileName: (profile: DeadlineProfile) => string;
  yearLabel: string;
  upcoming: string;
  movedNote: (from: string) => string;
  authority: string;
  form: string;
  empty: string;
  months: string;
}

/**
 * The calendar, month by month. Plain links rather than a date picker: the
 * profile and the year are in the address, so a paušalac can bookmark their
 * own calendar and a link to it means the same thing to everyone.
 */
export function DeadlineCalendar({
  occurrences,
  upcoming,
  profile,
  year,
  years,
  labels,
  hrefFor,
  subscribe,
}: {
  occurrences: DeadlineOccurrence[];
  upcoming: DeadlineOccurrence[];
  profile: DeadlineProfile | null;
  year: number;
  years: number[];
  labels: CalendarLabels;
  hrefFor: (options: { profile: DeadlineProfile | null; year: number }) => string;
  subscribe: React.ReactNode;
}) {
  const months = byMonth(occurrences);

  return (
    <>
      <Section spacing="tight">
        <SectionHeading heading={labels.title} intro={labels.lead} level={1} />

        <div className="flex flex-col gap-4">
          <nav aria-label={labels.profileLabel} className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-ink-body">{labels.profileLabel}:</span>
            <a href={hrefFor({ profile: null, year })} aria-current={!profile ? 'true' : undefined}>
              <Badge tone={profile ? 'neutral' : 'accent'}>{labels.profileAll}</Badge>
            </a>
            {DEADLINE_PROFILES.map((option) => (
              <a
                key={option}
                href={hrefFor({ profile: option, year })}
                aria-current={profile === option ? 'true' : undefined}
              >
                <Badge tone={profile === option ? 'accent' : 'neutral'}>
                  {labels.profileName(option)}
                </Badge>
              </a>
            ))}
          </nav>

          <nav aria-label={labels.yearLabel} className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-ink-body">{labels.yearLabel}:</span>
            {years.map((option) => (
              <a
                key={option}
                href={hrefFor({ profile, year: option })}
                aria-current={option === year ? 'true' : undefined}
              >
                <Badge tone={option === year ? 'accent' : 'neutral'}>{option}</Badge>
              </a>
            ))}
          </nav>
        </div>

        <Alert tone="info" className="measure mt-6">
          <p>{labels.holidayNote}</p>
        </Alert>
      </Section>

      {upcoming.length ? (
        <Section spacing="tight" tone="sunken">
          <h2 className="mb-4 text-lg">{labels.upcoming}</h2>
          <ul className="flex flex-col gap-3">
            {upcoming.map((entry) => (
              <li key={`${entry.due}-${entry.title}`} className="flex items-start gap-3 text-sm">
                <CalendarDays className="mt-0.5 size-4 shrink-0 text-accent-text" aria-hidden />
                <span>
                  <strong className="font-medium">{dayAndMonth(entry.due, labels.months)}</strong>
                  <span className="ms-2">{entry.title}</span>
                </span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section spacing="tight">
        {months.size ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[...months.entries()].map(([month, entries]) => (
              <section key={month} aria-labelledby={`mesec-${month}`}>
                <h2 id={`mesec-${month}`} className="font-heading text-lg text-accent-text">
                  {monthName(labels.months, month)}
                </h2>
                <ul className="mt-3 flex flex-col divide-y divide-border border-t border-border">
                  {entries.map((entry) => (
                    <li key={`${entry.due}-${entry.title}`} className="py-3">
                      <p className="flex items-baseline gap-2">
                        <span className="tabular font-medium" data-numeric>
                          {Number(entry.due.slice(8, 10))}.
                        </span>
                        <span>{entry.title}</span>
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-body">
                        {entry.formName ? (
                          <span>
                            {labels.form}: {entry.formName}
                          </span>
                        ) : null}
                        {entry.authority ? (
                          <span>
                            {labels.authority}: {entry.authority}
                          </span>
                        ) : null}
                        {entry.link ? (
                          <a
                            href={entry.link}
                            className="inline-flex items-center gap-1 text-accent-text underline underline-offset-4"
                          >
                            <ExternalLink className="size-3" aria-hidden />
                            {entry.formName ?? entry.title}
                          </a>
                        ) : null}
                      </p>
                      {entry.moved ? (
                        <p className="mt-1 text-xs text-ink-body">
                          {labels.movedNote(dayAndMonth(entry.nominal, labels.months))}
                        </p>
                      ) : null}
                      {entry.description ? (
                        <p className="mt-1 text-sm text-ink-body">{entry.description}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <p className="text-ink-body">{labels.empty}</p>
        )}
      </Section>

      <Section spacing="tight" tone="sunken">
        {subscribe}
      </Section>
    </>
  );
}

function dayAndMonth(iso: string, months: string): string {
  const month = Number(iso.slice(5, 7));
  return `${Number(iso.slice(8, 10))}. ${monthName(months, month)}`;
}
