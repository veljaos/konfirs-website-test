import * as React from 'react';
import Link from 'next/link';
import { CalendarDays, ExternalLink, Printer } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Section, SectionHeading } from '@/components/sections/section';
import { TabsNav } from '@/components/ui/tabs-nav';
import { cn } from '@/lib/cn';
import type { DeadlineOccurrence, DeadlineProfile } from '@/lib/deadlines';
import { byMonth, DEADLINE_PROFILES, daysBetween, daysWithDeadlines } from '@/lib/deadlines';
import { monthName } from '@/lib/i18n/months';
import { formatDate } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { MonthGrid } from './month-grid';
import { RememberProfile } from './remember-profile';

export interface CalendarLabels {
  title: string;
  lead: string;
  holidayNote: string;
  profileLabel: string;
  profileAll: string;
  profileName: (profile: DeadlineProfile) => string;
  yearLabel: string;
  movedNote: (from: string) => string;
  movedFrom: string;
  authority: string;
  form: string;
  forWhom: string;
  empty: string;
  months: string;
  weekdaysShort: string;
  next14: string;
  next14Lead: string;
  daysLeft: (days: number) => string;
  overdue: string;
  viewCalendar: string;
  viewList: string;
  monthGrid: string;
  chosenDay: (day: string) => string;
  noneThatDay: string;
  allDays: string;
  nothingSoon: string;
}

/**
 * The filing calendar: what is coming, then the year at a glance.
 *
 * It used to be one very long list of every deadline in the year, which is
 * the one shape that answers neither question a reader has. They have two:
 * what do I have to do in the next two weeks, and when is the busy month.
 * So: large cards for the next fourteen days, then the year as twelve small
 * months with a dot on every day something is due, then a day's own list
 * when a day is chosen, and a plain list for whoever wants to print one.
 *
 * Everything that looks like a control is a link, so the profile, the year,
 * the chosen day and the view are all in the address.
 */
export function DeadlineCalendar({
  occurrences,
  soon,
  profile,
  locale,
  year,
  years,
  day,
  view,
  labels,
  hrefFor,
  subscribe,
}: {
  occurrences: DeadlineOccurrence[];
  /** Everything due in the next fourteen days, with how far off each is. */
  soon: (DeadlineOccurrence & { daysLeft: number })[];
  profile: DeadlineProfile | null;
  locale: Locale;
  year: number;
  years: number[];
  /** The day chosen in the address, if any. */
  day: string | null;
  view: 'calendar' | 'list';
  labels: CalendarLabels;
  hrefFor: (options: {
    profile?: DeadlineProfile | null;
    year?: number;
    day?: string | null;
    view?: 'calendar' | 'list';
  }) => string;
  subscribe: React.ReactNode;
}) {
  const months = byMonth(occurrences);
  const chosen = day ? occurrences.filter((entry) => entry.due === day) : [];

  return (
    <>
      <React.Suspense fallback={null}>
        <RememberProfile />
      </React.Suspense>

      <Section spacing="tight" centred>
        <SectionHeading heading={labels.title} intro={labels.lead} level={1} align="center" />

        <div className="mt-6 flex flex-col gap-4">
          <TabsNav
            label={labels.profileLabel}
            items={[
              {
                key: 'all',
                label: labels.profileAll,
                href: hrefFor({ profile: null, day: null }),
                current: !profile,
              },
              ...DEADLINE_PROFILES.map((option) => ({
                key: option,
                label: labels.profileName(option),
                href: hrefFor({ profile: option, day: null }),
                current: profile === option,
              })),
            ]}
          />

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <nav aria-label={labels.yearLabel} className="flex items-center gap-2">
              <span className="text-ink-body text-sm">{labels.yearLabel}:</span>
              {years.map((option) => (
                <Link
                  key={option}
                  href={hrefFor({ year: option, day: null })}
                  aria-current={option === year ? 'true' : undefined}
                >
                  <Badge tone={option === year ? 'accent' : 'neutral'}>{option}</Badge>
                </Link>
              ))}
            </nav>

            <nav aria-label={labels.viewCalendar} className="flex items-center gap-2 no-print">
              <Link
                href={hrefFor({ view: 'calendar' })}
                aria-current={view === 'calendar' ? 'true' : undefined}
                className={cn(
                  'text-sm underline-offset-4',
                  view === 'calendar' ? 'text-ink font-medium' : 'text-accent-text hover:underline',
                )}
              >
                {labels.viewCalendar}
              </Link>
              <span aria-hidden className="text-ink-muted">
                ·
              </span>
              <Link
                href={hrefFor({ view: 'list', day: null })}
                aria-current={view === 'list' ? 'true' : undefined}
                className={cn(
                  'inline-flex items-center gap-1 text-sm underline-offset-4',
                  view === 'list' ? 'text-ink font-medium' : 'text-accent-text hover:underline',
                )}
              >
                <Printer aria-hidden strokeWidth={1.5} className="size-4" />
                {labels.viewList}
              </Link>
            </nav>
          </div>
        </div>

        <Alert tone="info" className="measure mt-6 text-start">
          <p>{labels.holidayNote}</p>
        </Alert>
      </Section>

      {view === 'calendar' ? (
        <>
          <Section spacing="tight" tone="sunken">
            <SectionHeading heading={labels.next14} intro={labels.next14Lead} level={2} />
            {soon.length ? (
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {soon.map((entry) => (
                  <li
                    key={`${entry.due}-${entry.title}`}
                    className="border-border bg-surface flex flex-col depth-rest rounded-[var(--radius-lg)] border p-5"
                  >
                    <p className="flex items-baseline justify-between gap-3">
                      <span className="font-heading text-ink text-2xl font-semibold">
                        {dayAndMonth(entry.due, locale)}
                      </span>
                      <Badge tone="accent">{labels.daysLeft(entry.daysLeft)}</Badge>
                    </p>
                    <p className="text-ink mt-3 font-medium">{entry.title}</p>
                    {entry.profiles.length ? (
                      <p className="text-ink-muted mt-2 text-xs">
                        <span className="font-semibold tracking-wide uppercase">
                          {labels.forWhom}
                        </span>{' '}
                        {entry.profiles.map((one) => labels.profileName(one)).join(', ')}
                      </p>
                    ) : null}
                    <Moved entry={entry} labels={labels} locale={locale} className="mt-2" />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-ink-body mt-4">{labels.nothingSoon}</p>
            )}
          </Section>

          <Section spacing="tight">
            <h2 className="font-heading text-ink mb-6 text-lg font-semibold">{labels.monthGrid}</h2>
            <MonthGrid
              year={year}
              days={daysWithDeadlines(occurrences)}
              chosen={day}
              hrefForDay={(one) => hrefFor({ day: one })}
              monthNames={labels.months}
              weekdays={labels.weekdaysShort}
              label={labels.monthGrid}
            />

            {day ? (
              <div className="border-border bg-surface mt-8 depth-rest rounded-[var(--radius-lg)] border p-6">
                <h3 className="font-heading text-ink text-lg font-semibold">
                  {labels.chosenDay(dayAndMonth(day, locale))}
                </h3>
                {chosen.length ? (
                  <ul className="divide-border mt-4 flex flex-col divide-y">
                    {chosen.map((entry) => (
                      <li key={`${entry.due}-${entry.title}`} className="py-3 first:pt-0">
                        <Entry entry={entry} labels={labels} locale={locale} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-ink-body mt-2">{labels.noneThatDay}</p>
                )}
                <p className="mt-4">
                  <Link
                    href={hrefFor({ day: null })}
                    className="text-accent-text text-sm underline underline-offset-4"
                  >
                    {labels.allDays}
                  </Link>
                </p>
              </div>
            ) : null}
          </Section>
        </>
      ) : (
        <Section spacing="tight">
          {months.size ? (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {[...months.entries()].map(([month, entries]) => (
                <section key={month} aria-labelledby={`mesec-${String(month)}`}>
                  <h2
                    id={`mesec-${String(month)}`}
                    className="font-heading text-accent-text text-lg"
                  >
                    {monthName(labels.months, month)}
                  </h2>
                  <ul className="divide-border border-border mt-3 flex flex-col divide-y border-t">
                    {entries.map((entry) => (
                      <li key={`${entry.due}-${entry.title}`} className="py-3">
                        <Entry entry={entry} labels={labels} locale={locale} withDay />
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
      )}

      <Section spacing="tight" tone="sunken">
        {subscribe}
      </Section>
    </>
  );
}

/** One deadline, as it reads in a list. */
function Entry({
  entry,
  labels,
  locale,
  withDay = false,
}: {
  entry: DeadlineOccurrence;
  labels: CalendarLabels;
  locale: Locale;
  withDay?: boolean;
}) {
  return (
    <>
      <p className="flex items-baseline gap-2">
        {withDay ? (
          <span className="tabular font-medium" data-numeric>
            {Number(entry.due.slice(8, 10))}.
          </span>
        ) : null}
        <span className="text-ink font-medium">{entry.title}</span>
      </p>
      <p className="text-ink-body mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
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
            className="text-accent-text inline-flex items-center gap-1 underline underline-offset-4"
          >
            <ExternalLink className="size-3" aria-hidden />
            {entry.formName ?? entry.title}
          </a>
        ) : null}
      </p>
      <Moved entry={entry} labels={labels} locale={locale} className="mt-1" />
      {entry.description ? <p className="text-ink-body mt-1 text-sm">{entry.description}</p> : null}
    </>
  );
}

/**
 * A deadline the weekend or a holiday moved, shown as both dates.
 *
 * The original is struck through and the one that counts is beside it, so a
 * reader who remembers "the fifteenth" sees why their calendar says the
 * seventeenth, rather than wondering whether the page is wrong.
 */
function Moved({
  entry,
  labels,
  locale,
  className,
}: {
  entry: DeadlineOccurrence;
  labels: CalendarLabels;
  locale: Locale;
  className?: string;
}) {
  if (!entry.moved) return null;
  return (
    <p className={cn('text-ink-muted flex items-center gap-1.5 text-xs', className)}>
      <CalendarDays aria-hidden strokeWidth={1.5} className="size-3.5" />
      <span>{labels.movedFrom}</span>
      <s className="tabular" data-numeric>
        {dayAndMonth(entry.nominal, locale)}
      </s>
    </p>
  );
}

/**
 * A deadline's day, in the one date form.
 *
 * It used to be "31. decembar", which is the month written out, and round
 * 7b put an end to those: one shape for every date the site writes. The
 * month names are still read, by the grid's own column headings, where
 * they are a heading and not a date.
 */
function dayAndMonth(iso: string, locale: Locale): string {
  return formatDate(`${iso}T00:00:00`, locale);
}

/** Exported for the page: how many days away a deadline is. */
export { daysBetween };
