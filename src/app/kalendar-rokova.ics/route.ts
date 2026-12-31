import { headers } from 'next/headers';
import { getTranslations } from 'next-intl/server';
import { buildIcal } from '@/lib/deadlines/ical';
import {
  forProfile,
  isDeadlineProfile,
  occurrencesForYear,
  parseRules,
  type DeadlineProfile,
} from '@/lib/deadlines';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { absoluteUrl } from '@/lib/i18n/paths';
import { deadlines as deadlinesGlobal, holidayList } from '@/lib/payload/queries';
import { serves } from '@/lib/routes';
import { siteFromHost } from '@/lib/site';
import { currentYear } from '@/lib/time/day';

/**
 * The calendar as a feed, at /kalendar-rokova.ics.
 *
 * Outside the `(sites)` tree, like the RSS feed and for the same reason: the
 * proxy passes a path with a file extension through without rewriting the
 * host into it, so the route works its own host out from the `Host` header.
 *
 * Two years are published, this one and the next, so a subscriber's calendar
 * does not run dry in December. Always Latin: a calendar application has no
 * way to ask for Cyrillic.
 */
export const revalidate = 3600;

export async function GET(request: Request): Promise<Response> {
  const headerList = await headers();
  const site = siteFromHost(headerList.get('host'));
  if (!serves(site, 'kalendar-rokova')) {
    return new Response('Not found', { status: 404 });
  }

  const asked = new URL(request.url).searchParams.get('profil');
  const profile: DeadlineProfile | null = isDeadlineProfile(asked) ? asked : null;

  const t = await getTranslations({ locale: DEFAULT_LOCALE, namespace: 'deadlines' });
  const global = await deadlinesGlobal(DEFAULT_LOCALE);
  const rules = parseRules(global.items);

  const holidays = await holidayList(DEFAULT_LOCALE);
  const thisYear = currentYear();
  const occurrences = forProfile(
    [
      ...occurrencesForYear(rules, thisYear, holidays),
      ...occurrencesForYear(rules, thisYear + 1, holidays),
    ],
    profile,
  );

  const name = profile
    ? `${t('title')}: ${t(profileKey(profile))}`
    : `${t('title')}: ${t('profileAll')}`;

  const body = buildIcal({
    occurrences,
    profile,
    calendarName: name,
    pageUrl: absoluteUrl('/kalendar-rokova', site, DEFAULT_LOCALE),
    holidays,
  });

  return new Response(body, {
    headers: {
      'content-type': 'text/calendar; charset=utf-8',
      'content-disposition': 'inline; filename="konfirs-rokovi.ics"',
      'cache-control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}

function profileKey(profile: DeadlineProfile): string {
  const camel = profile
    .split('-')
    .map((part, index) => (index === 0 ? part : part[0]?.toUpperCase() + part.slice(1)))
    .join('');
  return `profile${camel[0]?.toUpperCase()}${camel.slice(1)}`;
}
