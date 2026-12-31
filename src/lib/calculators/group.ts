import { startOf, type NamedValue, type YearParameters } from './parameters';

/**
 * The figures of one group, each with what applies on a day and with every
 * other amount it has had.
 *
 * A figure has a day of its own where the law gives it one: the non-taxable
 * amounts change on 1 February and not on 1 January, so on 5 January the
 * amount of the year before is still the right one.
 */
export interface GroupAmount {
  value: number;
  from: string;
  unread: boolean;
  note?: string;
}

export interface GroupFigure {
  key: string;
  label: string;
  per?: string;
  /** The unit. Called `kind` because that name is never put into Cyrillic. */
  kind: NonNullable<NamedValue['unit']>;
  /** What applies on the day asked about, or nothing before its first day. */
  now: GroupAmount | null;
  /** Every amount, newest first. */
  all: GroupAmount[];
}

export function figuresOf(rows: YearParameters[], group: string, day: string): GroupFigure[] {
  const found = new Map<string, GroupFigure>();
  for (const row of [...rows].sort((a, b) => startOf(b).localeCompare(startOf(a)))) {
    for (const value of row.values ?? []) {
      if ((value.group ?? '') !== group) continue;
      const amount: GroupAmount = {
        value: value.value,
        from: value.validFrom ?? startOf(row),
        unread: value.unread === true,
        ...(value.note ? { note: value.note } : {}),
      };
      const known = found.get(value.key);
      if (known) known.all.push(amount);
      else
        found.set(value.key, {
          key: value.key,
          label: value.label,
          ...(value.per ? { per: value.per } : {}),
          kind: value.unit ?? 'rsd',
          now: null,
          all: [amount],
        });
    }
  }
  for (const figure of found.values()) {
    figure.all.sort((a, b) => b.from.localeCompare(a.from));
    figure.now = figure.all.find((one) => one.from <= day) ?? null;
  }
  return [...found.values()];
}
