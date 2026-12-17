import Link from 'next/link';
import { cn } from '@/lib/cn';
import { dayAfter } from '@/lib/deadlines';
import { monthName } from '@/lib/i18n/months';

/**
 * A year as twelve small months, with a dot on every day something is due.
 *
 * It is the thing a long list cannot do: show at a glance that March is
 * busy and August is empty. A day with something on it is a link, so
 * choosing one is an address, which means it can be linked to and the back
 * button works.
 *
 * Monday first, as a calendar in Serbia is.
 */
export function MonthGrid({
  year,
  days,
  chosen,
  hrefForDay,
  monthNames,
  weekdays,
  label,
}: {
  year: number;
  /** Every day of the year that has something due, as `YYYY-MM-DD`. */
  days: Set<string>;
  chosen?: string | null;
  hrefForDay: (day: string) => string;
  monthNames: string;
  /** Seven short names, Monday first, comma separated. */
  weekdays: string;
  label: string;
}) {
  const short = weekdays.split(',').map((one) => one.trim());

  return (
    <section aria-label={label}>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 12 }, (_, index) => index + 1).map((month) => (
          <div key={month}>
            <h3 className="font-heading text-ink text-sm font-semibold">
              {monthName(monthNames, month)}
            </h3>
            <table className="mt-2 w-full border-collapse">
              <caption className="sr-only">{monthName(monthNames, month)}</caption>
              <thead>
                <tr>
                  {short.map((name) => (
                    <th
                      key={name}
                      scope="col"
                      className="text-ink-muted pb-1 text-[11px] font-normal"
                    >
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weeksOf(year, month).map((week) => (
                  <tr key={week[0] ?? String(month)}>
                    {week.map((day, position) => (
                      <td key={day || `empty-${String(position)}`} className="p-0 text-center">
                        {day ? (
                          <Cell
                            day={day}
                            due={days.has(day)}
                            chosen={day === chosen}
                            href={hrefForDay(day)}
                          />
                        ) : (
                          <span className="block py-1" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </section>
  );
}

function Cell({
  day,
  due,
  chosen,
  href,
}: {
  day: string;
  due: boolean;
  chosen: boolean;
  href: string;
}) {
  const number = Number(day.slice(8, 10));
  if (!due) {
    return (
      <span className="text-ink-muted tabular block py-1 text-xs" data-numeric>
        {number}
      </span>
    );
  }
  return (
    <Link
      href={href}
      aria-current={chosen ? 'date' : undefined}
      className={cn(
        'tabular relative block rounded-[4px] py-1 text-xs font-medium',
        chosen ? 'bg-accent text-accent-ink' : 'text-ink hover:bg-accent-soft',
      )}
      data-numeric
    >
      {number}
      {chosen ? null : (
        <span
          aria-hidden
          className="bg-accent absolute inset-x-0 bottom-0.5 mx-auto size-1 rounded-full"
        />
      )}
    </Link>
  );
}

/** One month as rows of seven, Monday first, with blanks at the edges. */
function weeksOf(year: number, month: number): string[][] {
  const first = `${String(year)}-${String(month).padStart(2, '0')}-01`;
  const weekday = (new Date(`${first}T12:00:00Z`).getUTCDay() + 6) % 7;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const cells: string[] = Array.from({ length: weekday }, () => '');
  for (let day = 1; day <= last; day += 1) {
    cells.push(`${String(year)}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
  }
  while (cells.length % 7 !== 0) cells.push('');

  const weeks: string[][] = [];
  for (let start = 0; start < cells.length; start += 7) weeks.push(cells.slice(start, start + 7));
  return weeks;
}

/** Exported for the test: the same arithmetic the grid uses. */
export { weeksOf, dayAfter };
