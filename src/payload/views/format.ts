import { calendarDay } from '@/lib/time/day';

/**
 * A day as the admin prints it: `10. 12. 2026.`
 *
 * The value out of the database is a moment, so it is turned into a day in
 * Serbia first; printing the ISO string showed a date that was sometimes
 * yesterday's and always unreadable.
 */
export function dan(value: unknown): string {
  if (typeof value !== 'string' || !value) return '';
  const [year, month, day] = calendarDay(value).split('-');
  return `${Number(day)}. ${Number(month)}. ${year}.`;
}

/** A moment, with its time: `10. 12. 2026. u 14:05`. */
export function trenutak(value: unknown): string {
  if (typeof value !== 'string' || !value) return '';
  const when = new Date(value);
  if (Number.isNaN(when.getTime())) return '';
  const time = new Intl.DateTimeFormat('sr-Latn-RS', {
    timeZone: 'Europe/Belgrade',
    hour: '2-digit',
    minute: '2-digit',
  }).format(when);
  return `${dan(value)} u ${time}`;
}

/** The two document kinds, as a person says them. */
export const VRSTA: Record<string, string> = {
  potvrda: 'Potvrda',
  sertifikat: 'Sertifikat',
};

/** What a decided attempt is called. */
export const ISHOD: Record<string, string> = {
  accepted: 'prihvaćen',
  annulled: 'poništen',
  review: 'na pregledu',
  started: 'u toku',
  submitted: 'predat',
};
