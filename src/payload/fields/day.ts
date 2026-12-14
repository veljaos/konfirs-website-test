import type { DateField, FieldHook } from 'payload';
import { calendarDay } from '@/lib/time/day';

/**
 * A field that holds a day rather than a moment.
 *
 * Payload stores a date field as a timestamp, and a timestamp is a
 * different day depending on where you read it. A holiday typed as
 * 1 January in Belgrade arrives as `2026-12-31T23:00:00.000Z`, and
 * everything downstream that took the first ten characters of that read the
 * wrong day.
 *
 * So a day-only field is snapped on the way into the database: whatever
 * moment the admin's browser sent, the day it falls on in Serbia is stored
 * as that day's UTC midnight. After this, one row is one day, the same row
 * is found by the same query from any machine, and reading it back needs no
 * cleverness.
 *
 * The one case it cannot settle is an editor east of Serbia typing late at
 * night, whose browser sends a moment that is already tomorrow in Belgrade.
 * Konfirs's editors are in Serbia, and the admin shows the stored day back,
 * so a wrong day is visible immediately.
 */
const snapToDay: FieldHook = ({ value }) => {
  if (value === null || value === undefined || value === '') return value;
  const day = calendarDay(value as string | Date);
  return day ? new Date(`${day}T00:00:00.000Z`).toISOString() : value;
};

export function dayOnlyField(field: Omit<DateField, 'type'>): DateField {
  return {
    ...field,
    type: 'date',
    hooks: {
      ...field.hooks,
      beforeChange: [...(field.hooks?.beforeChange ?? []), snapToDay],
    },
    admin: {
      ...field.admin,
      // A day has no time of day: without a display format of its own it
      // would be shown with the admin's `dateFormat`, which ends in 00:00.
      date: {
        displayFormat: 'dd.MM.yyyy.',
        ...field.admin?.date,
        pickerAppearance: 'dayOnly',
      },
    },
  };
}
