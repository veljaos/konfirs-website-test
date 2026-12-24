import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Beside } from '@/components/content/related-pages';
import { DeadlineCalendar } from '@/components/deadlines/calendar';
import { CopyLink } from '@/components/ui/copy-link';
import {
  daysBetween,
  forProfile,
  holidaysKnown,
  isDeadlineProfile,
  occurrencesForYear,
  parseRules,
  withinDays,
  type DeadlineProfile,
} from '@/lib/deadlines';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { deadlines as deadlinesGlobal, holidayList } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey, siteOrigin } from '@/lib/site';
import { currentYear, today } from '@/lib/time/day';

export const revalidate = 3600;

/**
 * The years a reader can pick.
 *
 * This year and the next, which is as far as the rules are known, plus any
 * year whose non-working days are already in the admin. The year it is comes
 * from Serbia, not from the server: on 1 January at 00:30 Belgrade time a
 * server in UTC still thinks it is December.
 */
function offeredYears(known: Iterable<number>): number[] {
  const now = currentYear();
  return [...new Set([...known, now, now + 1])].sort((a, b) => a - b);
}

/**
 * Which year the calendar opens on.
 *
 * Not a year whose non-working days nobody has entered yet: the dates would
 * move onto Saturdays and holidays. Until the eleven rows for a year are in
 * the admin, the calendar opens on the last year that has them and says so.
 */
function openingYear(known: Set<number>): number {
  const now = currentYear();
  if (known.has(now)) return now;
  const earlier = [...known].filter((year) => year <= now).sort((a, b) => b - a)[0];
  return earlier ?? now;
}

/**
 * The filing calendar. The rules live in the `deadlines` global; this page
 * turns them into dates for one year and one profile, and offers the same
 * thing as a feed a calendar app can subscribe to.
 */
export default async function DeadlineCalendarPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'kalendar-rokova');

  const query = await searchParams;
  const { script } = await requestContext();
  const t = await getTranslations('deadlines');
  const common = await getTranslations('common');

  const askedProfile = first(query.profil);
  const profile: DeadlineProfile | null = isDeadlineProfile(askedProfile) ? askedProfile : null;

  const global = await deadlinesGlobal(locale);
  const rules = parseRules(applyScript(global.items, locale, script));
  // The non-working days come from the admin, so a new year is eleven rows
  // typed in rather than a deployment.
  const holidays = await holidayList(locale);

  const years = offeredYears(holidays.years);
  const opening = openingYear(holidays.years);
  const askedYear = Number(first(query.godina));
  const year = years.includes(askedYear) ? askedYear : opening;
  const all = occurrencesForYear(rules, year, holidays);
  const forThisProfile = forProfile(all, profile);
  // Today in Serbia. Between midnight and 01:00 the server's own day is
  // still yesterday, and this page would have shown yesterday's deadlines.
  const now = today();

  const feedUrl = `${siteOrigin(site)}/kalendar-rokova.ics${profile ? `?profil=${profile}` : ''}`;

  // The day a reader chose in the address, and the view they asked for.
  const askedDay = first(query.dan);
  const day = askedDay && /^\d{4}-\d{2}-\d{2}$/.test(askedDay) ? askedDay : null;
  const view = first(query.prikaz) === 'spisak' ? 'list' : 'calendar';

  // The next fortnight, with how far off each one is. The window is the
  // page's, not the data's: fourteen days is what a person plans around.
  const soon = withinDays(forThisProfile, now, 14).map((entry) => ({
    ...entry,
    daysLeft: daysBetween(now, entry.due),
  }));

  return (
    <>
      <DeadlineCalendar
        occurrences={forThisProfile}
        soon={soon}
        profile={profile}
        locale={locale}
        year={year}
        years={years}
        day={day}
        view={view}
        hrefFor={(next) => {
          const search = new URLSearchParams();
          const nextProfile = next.profile === undefined ? profile : next.profile;
          const nextYear = next.year ?? year;
          const nextDay = next.day === undefined ? day : next.day;
          const nextView = next.view ?? view;
          // "Svi" carries a value of its own rather than no parameter at
          // all: without it the remembered profile would put itself back the
          // moment a reader asked for every profile.
          search.set('profil', nextProfile ?? 'svi');
          if (nextYear !== opening) search.set('godina', String(nextYear));
          if (nextDay) search.set('dan', nextDay);
          if (nextView === 'list') search.set('prikaz', 'spisak');
          const rest = search.toString();
          return `${localePath('/kalendar-rokova', locale)}${rest ? `?${rest}` : ''}`;
        }}
        labels={{
          title: t('title'),
          lead: t('lead'),
          holidayNote: holidaysKnown(year, holidays)
            ? year === currentYear()
              ? t('holidayNoteChecked', { year })
              : t('holidayNoteOtherYear', { year, now: currentYear() })
            : t('holidayNote', { year }),
          profileLabel: t('profileLabel'),
          profileAll: t('profileAll'),
          profileName: (option) => t(profileKey(option)),
          yearLabel: t('yearLabel'),
          movedNote: (from) => t('movedNote', { from }),
          movedFrom: t('movedFrom'),
          authority: t('authority'),
          form: t('form'),
          forWhom: t('forWhom'),
          empty: t('empty'),
          months: common('months'),
          weekdaysShort: t('weekdaysShort'),
          next14: t('next14'),
          next14Lead: t('next14Lead'),
          // Zero is not a plural form in either language: "još 0 dana"
          // and "0 days left" are both the wrong sentence for today.
          daysLeft: (days) => (days <= 0 ? t('dueToday') : t('daysLeft', { days })),
          overdue: t('overdue'),
          viewCalendar: t('viewCalendar'),
          viewList: t('viewList'),
          monthGrid: t('monthGrid'),
          chosenDay: (one) => t('chosenDay', { day: one }),
          noneThatDay: t('noneThatDay'),
          allDays: t('allDays'),
          nothingSoon: t('nothingSoon'),
        }}
        subscribe={
          <div className="measure">
            <h2 className="text-lg">{t('subscribe')}</h2>
            <p className="mt-2 text-sm text-ink-body">{t('subscribeNote')}</p>
            <div className="mt-4">
              <CopyLink
                value={feedUrl}
                label={t('copyLink')}
                copiedLabel={common('copied')}
                openLabel={t('subscribe')}
              />
            </div>
          </div>
        }
      />
      <Beside site={site} locale={locale} path="/kalendar-rokova" />
    </>
  );
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function profileKey(profile: DeadlineProfile): string {
  const camel = profile
    .split('-')
    .map((part, index) => (index === 0 ? part : part[0]?.toUpperCase() + part.slice(1)))
    .join('');
  return `profile${camel[0]?.toUpperCase()}${camel.slice(1)}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'kalendar-rokova')) return {};
  const t = await getTranslations({ locale, namespace: 'deadlines' });

  return pageMetadata({
    site,
    locale,
    path: '/kalendar-rokova',
    year: openingYear((await holidayList(locale)).years),
    title: t('title'),
    description: t('lead'),
  });
}
