'use client';

import * as React from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { monthName, monthNames } from '@/lib/i18n/months';
import { formatDay } from '@/lib/i18n/format';
import { addDays, isDay, today, type Day } from '@/lib/time/day';
import { readTypedDay, weeksOf, withDots } from '@/lib/time/typed-day';
import { Input } from './input';

/**
 * The one field for a date.
 *
 * The browser's own field writes a date the way the computer is set up, so
 * the same day was 12/31/2026 for one visitor and 31.12.2026. for another.
 * This one shows and reads `31.12.2026.` for everybody, and what it hands
 * on, to a form or to an address, stays `2026-12-31`.
 *
 * It is a text field first: a date somebody knows is typed faster than it is
 * picked. The calendar is for the other case, starts on Monday, and is
 * worked with the arrows, Page Up and Page Down, Home and End, and Escape.
 *
 * Without JavaScript the text field carries the name itself, and whoever
 * reads the form reads both ways of writing (`readTypedDay`).
 */
export interface DateInputProps extends Omit<
  React.ComponentProps<'input'>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'size'
> {
  value?: string;
  defaultValue?: string;
  /** The day, or what was typed when it is not one, so a form can say so. */
  onDayChange?: (day: string) => void;
  min?: Day;
  max?: Day;
}

const nothingToWatch = () => () => undefined;
const shown = (value: string) => (isDay(value) ? formatDay(value) : value);

export function DateInput({
  id,
  name,
  value,
  defaultValue = '',
  onDayChange,
  onBlur,
  min,
  max,
  className,
  disabled,
  ...props
}: DateInputProps) {
  const t = useTranslations('dateField');
  const [own, setOwn] = React.useState(defaultValue);
  const day = value ?? own;
  const [text, setText] = React.useState(shown(day));
  const [open, setOpen] = React.useState(false);
  const ready = React.useSyncExternalStore(
    nothingToWatch,
    () => true,
    () => false,
  );
  const hidden = React.useRef<HTMLInputElement>(null);
  const field = React.useRef<HTMLDivElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);

  // A value that changed from outside, a restored link or a cleared form.
  const [last, setLast] = React.useState(day);
  if (day !== last) {
    setLast(day);
    if (day !== (readTypedDay(text) ?? text.trim())) setText(shown(day));
  }

  const put = (next: string) => {
    if (value === undefined) setOwn(next);
    onDayChange?.(next);
    // A form that listens for `input` hears this field like any other.
    if (hidden.current) {
      hidden.current.value = next;
      hidden.current.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  const close = (back: boolean) => {
    setOpen(false);
    if (back) button.current?.focus();
  };

  return (
    <div
      ref={field}
      className="relative"
      onBlur={(event) => {
        if (open && !field.current?.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <Input
        {...props}
        id={id}
        name={ready ? undefined : name}
        inputMode="numeric"
        autoComplete="off"
        placeholder={t('placeholder')}
        disabled={disabled}
        value={text}
        className={cn('tabular pe-12', className)}
        onChange={(event) => {
          const next = withDots(text, event.target.value);
          setText(next);
          put(next.trim() ? (readTypedDay(next) ?? next.trim()) : '');
        }}
        onBlur={(event) => {
          const read = readTypedDay(text);
          if (read) setText(formatDay(read));
          onBlur?.(event);
        }}
      />
      {name ? (
        <input ref={hidden} type="hidden" name={ready ? name : undefined} value={day} readOnly />
      ) : null}
      <button
        ref={button}
        type="button"
        disabled={disabled}
        aria-label={t('open')}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open && id ? `${id}-calendar` : undefined}
        onClick={() => {
          setOpen((was) => !was);
        }}
        className="text-ink-muted hover:text-ink absolute inset-y-0 end-0 flex w-11 cursor-pointer items-center justify-center disabled:cursor-not-allowed"
      >
        <CalendarDays className="size-5" aria-hidden />
      </button>
      {open ? (
        <Calendar
          id={id ? `${id}-calendar` : undefined}
          day={isDay(day) ? day : null}
          min={min}
          max={max}
          onPick={(next) => {
            setText(formatDay(next));
            put(next);
            close(true);
          }}
          onEscape={() => {
            close(true);
          }}
        />
      ) : null}
    </div>
  );
}

function clamp(day: Day, min?: Day, max?: Day): Day {
  if (min && day < min) return min;
  if (max && day > max) return max;
  return day;
}

/** The same day so many months away, or the last one that month has. */
function moveMonths(day: Day, count: number): Day {
  const [year, month, date] = day.split('-').map(Number) as [number, number, number];
  const first = new Date(Date.UTC(year, month - 1 + count, 1));
  const length = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  first.setUTCDate(Math.min(date, length));
  return first.toISOString().slice(0, 10);
}

function Calendar({
  id,
  day,
  min,
  max,
  onPick,
  onEscape,
}: {
  id?: string;
  day: Day | null;
  min?: Day;
  max?: Day;
  onPick: (day: Day) => void;
  onEscape: () => void;
}) {
  const t = useTranslations('dateField');
  const common = useTranslations('common');
  const now = today();
  const [at, setAt] = React.useState(clamp(day ?? now, min, max));
  const grid = React.useRef<HTMLTableElement>(null);
  const moved = React.useRef(true);
  const months = common('months');
  const [year, month] = at.split('-').map(Number) as [number, number];
  const headingId = React.useId();

  React.useEffect(() => {
    // Only when the keys moved the day: a click on the next month must not
    // take the reader away from the button they are pressing.
    if (moved.current) grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
    moved.current = false;
  }, [at]);

  const go = (next: Day, byKey: boolean) => {
    moved.current = byKey;
    setAt(clamp(next, min, max));
  };

  const onKey = (event: React.KeyboardEvent) => {
    const weekday = (new Date(`${at}T12:00:00Z`).getUTCDay() + 6) % 7;
    const to: Record<string, () => Day> = {
      ArrowLeft: () => addDays(at, -1),
      ArrowRight: () => addDays(at, 1),
      ArrowUp: () => addDays(at, -7),
      ArrowDown: () => addDays(at, 7),
      Home: () => addDays(at, -weekday),
      End: () => addDays(at, 6 - weekday),
      PageUp: () => moveMonths(at, event.shiftKey ? -12 : -1),
      PageDown: () => moveMonths(at, event.shiftKey ? 12 : 1),
    };
    const step = to[event.key];
    if (!step) return;
    event.preventDefault();
    go(step(), true);
  };

  const arrow =
    'hover:bg-surface-sunken text-ink inline-flex size-10 cursor-pointer items-center justify-center rounded-[var(--radius-sm)]';

  return (
    <div
      id={id}
      role="dialog"
      aria-label={t('calendar')}
      className="border-border-control bg-surface-raised text-ink absolute start-0 top-full z-30 mt-1 w-[19rem] max-w-[calc(100vw-2rem)] rounded-[var(--radius-md)] border p-3 shadow-lg"
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        onEscape();
      }}
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          className={arrow}
          aria-label={t('previousMonth')}
          onClick={() => {
            go(moveMonths(at, -1), false);
          }}
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <p id={headingId} className="m-0 text-sm font-medium" aria-live="polite">
          {`${monthName(months, month)} ${String(year)}`}
        </p>
        <button
          type="button"
          className={arrow}
          aria-label={t('nextMonth')}
          onClick={() => {
            go(moveMonths(at, 1), false);
          }}
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>
      <table
        ref={grid}
        role="grid"
        aria-labelledby={headingId}
        className="mt-2 w-full border-collapse"
        onKeyDown={onKey}
      >
        <thead>
          <tr>
            {monthNames(t('weekdays')).map((one) => (
              <th key={one} scope="col" className="text-ink-muted pb-1 text-xs font-normal">
                {one}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeksOf(year, month).map((week, index) => (
            <tr key={index}>
              {week.map((one, position) => (
                <td
                  key={one || `empty-${String(position)}`}
                  className="p-0 text-center"
                  aria-selected={one ? one === day : undefined}
                >
                  {one ? (
                    <button
                      type="button"
                      tabIndex={one === at ? 0 : -1}
                      disabled={one !== clamp(one, min, max)}
                      aria-label={formatDay(one)}
                      aria-current={one === now ? 'date' : undefined}
                      onClick={() => {
                        onPick(one);
                      }}
                      className={cn(
                        'tabular size-10 cursor-pointer rounded-[var(--radius-sm)] text-sm',
                        'disabled:text-ink-muted disabled:cursor-not-allowed disabled:opacity-50',
                        one === day
                          ? 'bg-accent text-accent-ink font-medium'
                          : 'enabled:hover:bg-accent-soft',
                        one === now && one !== day ? 'ring-border-control ring-1 ring-inset' : '',
                      )}
                    >
                      {Number(one.slice(8))}
                    </button>
                  ) : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
