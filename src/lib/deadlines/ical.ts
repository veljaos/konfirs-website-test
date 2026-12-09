/**
 * The iCal feed. Written by hand rather than with a library: an all-day VEVENT
 * is nine lines of text, and RFC 5545's folding rule is one function.
 *
 * Each occurrence is one all-day event with a stable UID, so a calendar that
 * has subscribed before updates an event instead of adding a second copy.
 */

import { holidaysKnown, BUNDLED_TABLE, type Holidays } from './index';
import type { DeadlineOccurrence, DeadlineProfile } from './index';

const CRLF = '\r\n';

/** RFC 5545: no line over 75 octets; continuations begin with one space. */
function fold(line: string): string {
  const bytes = Buffer.from(line, 'utf8');
  if (bytes.length <= 75) return line;

  const parts: string[] = [];
  let start = 0;
  while (start < bytes.length) {
    const limit = parts.length === 0 ? 75 : 74;
    let end = Math.min(start + limit, bytes.length);
    // Never cut a multi-byte character in half.
    while (
      end > start &&
      end < bytes.length &&
      (bytes[end] ?? 0) >= 0x80 &&
      (bytes[end] ?? 0) < 0xc0
    ) {
      end -= 1;
    }
    parts.push(bytes.subarray(start, end).toString('utf8'));
    start = end;
  }
  return parts.join(`${CRLF} `);
}

function escape(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function compactDay(iso: string): string {
  return iso.replace(/-/g, '');
}

function plusOneDay(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return compactDay(date.toISOString().slice(0, 10));
}

export interface IcalInput {
  occurrences: DeadlineOccurrence[];
  profile: DeadlineProfile | null;
  /** Shown as the calendar's name in the subscriber's app. */
  calendarName: string;
  /** Absolute URL of the page the events link back to. */
  pageUrl: string;
  /** Fixed in tests; the current time otherwise. */
  now?: Date;
  /** The non-working days, so an event can say whether they were counted. */
  holidays?: Holidays;
}

export function buildIcal(input: IcalInput): string {
  const stamp = `${compactDay((input.now ?? new Date()).toISOString().slice(0, 10))}T000000Z`;
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Konfirs//Kalendar rokova//SR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escape(input.calendarName)}`,
    'X-WR-TIMEZONE:Europe/Belgrade',
  ];

  for (const entry of input.occurrences) {
    const uid = `${compactDay(entry.nominal)}-${slug(entry.formName ?? entry.title)}-${input.profile ?? 'sve'}@konfirs.com`;
    const summary = entry.formName ? `${entry.title} (${entry.formName})` : entry.title;
    const description = [
      entry.description,
      entry.authority ? `Podnosi se: ${entry.authority}` : null,
      entry.moved ? `Rok pada u neradni dan, pa se pomera na ${entry.due}.` : null,
      holidaysKnown(Number(entry.nominal.slice(0, 4)), input.holidays ?? BUNDLED_TABLE)
        ? 'Praznici su uračunati.'
        : 'Praznici nisu uračunati.',
    ]
      .filter(Boolean)
      .join('\n');

    lines.push(
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compactDay(entry.due)}`,
      `DTEND;VALUE=DATE:${plusOneDay(entry.due)}`,
      `SUMMARY:${escape(summary)}`,
      `DESCRIPTION:${escape(description)}`,
      `URL:${escape(entry.link ?? input.pageUrl)}`,
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'TRIGGER:-P3D',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escape(summary)}`,
      'END:VALARM',
      'END:VEVENT',
    );
  }

  lines.push('END:VCALENDAR');
  return lines.map(fold).join(CRLF) + CRLF;
}

function slug(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}
