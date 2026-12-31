'use client';

import { useRowLabel } from '@payloadcms/ui';

/**
 * A row that says what is in it.
 *
 * Payload numbers the rows of an array: "Sajt 01", "Godina 01", "Rok 01".
 * That is fine for two rows and useless for twenty: to find the deadline you
 * meant you have to open them one by one. So each list says which of its own
 * fields to show, and the row shows it.
 *
 * One component, parameterised by the field names it should try, in order.
 * The first one with something in it wins, and a row that is still empty
 * keeps the number Payload gave it.
 */
function label(
  data: Record<string, unknown>,
  keys: string[],
  fallback: string,
  index: number,
): string {
  for (const key of keys) {
    const value = data[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  }
  return `${fallback} ${String(index + 1).padStart(2, '0')}`;
}

function make(
  keys: string[],
  fallback: string,
  decorate?: (row: Record<string, unknown>, text: string) => string,
) {
  return function RowLabel() {
    const { data, rowNumber } = useRowLabel<Record<string, unknown>>();
    const text = label(data ?? {}, keys, fallback, rowNumber ?? 0);
    return <span>{decorate ? decorate(data ?? {}, text) : text}</span>;
  };
}

/** `Konfirs`, `Liro`, `Insights`: the site a row of settings is for. */
export const SiteRow = make(['site'], 'Sajt');

/** `PPP-PD za zarade`: a deadline by its own name. */
export const DeadlineRow = make(['title'], 'Rok', (row, text) => {
  const day = Number(row.dayOfMonth);
  return Number.isFinite(day) ? `${text} · ${String(day)}.` : text;
});

/** `2026, važi od 01.01.2026.`: a year of calculator figures. */
export const YearRow = function YearRow() {
  const { data, rowNumber } = useRowLabel<Record<string, unknown>>();
  const year = Number(data?.year);
  const from = typeof data?.validFrom === 'string' ? data.validFrom.slice(0, 10) : '';
  const written = from ? from.split('-').reverse().join('.') : '';
  if (!Number.isFinite(year)) return <span>Godina {String((rowNumber ?? 0) + 1)}</span>;
  return (
    <span>
      {String(year)}
      {written ? `, važi od ${written}.` : ''}
    </span>
  );
};

/** The text of a topic, an outcome, a bullet: whatever the row is made of. */
export const TextRow = make(['text', 'title', 'label', 'question', 'name'], 'Stavka');

/** A link, by what it says. */
export const LinkRow = make(['label', 'heading', 'title'], 'Veza');

/** A card or a step, by its title. */
export const CardRow = make(['title', 'heading', 'label', 'text'], 'Kartica');

/** A price, by its name. */
export const PriceRow = make(['name', 'label', 'title'], 'Stavka');

/** A holiday or any other named day. */
export const DayRow = make(['name', 'title'], 'Dan');

/** A coefficient or a named value: its own name, or its key. */
export const ValueRow = make(['label', 'name', 'key'], 'Vrednost');

/** `Putnički automobil: bez odbitka`. */
export const PairRow = make(['left'], 'Par', (row, text) =>
  typeof row.right === 'string' && row.right ? `${text}: ${row.right}` : text,
);

/** `Posle 7 dana`. */
export const FollowUpRow = make(['day'], 'Dan', (row, text) =>
  row.day ? `Posle ${String(row.day)} dana` : text,
);

/** A question in a test, by the question itself. */
export const QuestionRow = make(['prompt', 'question', 'text'], 'Pitanje');

/** `pro: uključeno`: an add-on's state in one package. */
export const PlanStateRow = make(['plan'], 'Paket', (row, text) => {
  const states: Record<string, string> = {
    included: 'uključeno',
    available: 'može da se doda',
    no: 'nije dostupno',
  };
  const state = typeof row.state === 'string' ? states[row.state] : undefined;
  return state ? `${text}: ${state}` : text;
});

/** `120.000`: a quick amount a calculator offers as a button. */
export const AmountRow = function AmountRow() {
  const { data, rowNumber } = useRowLabel<Record<string, unknown>>();
  const amount = Number(data?.amount);
  if (!Number.isFinite(amount)) return <span>Iznos {String((rowNumber ?? 0) + 1)}</span>;
  return <span>{amount.toLocaleString('sr-RS')}</span>;
};

const dayOf = (value: unknown): string =>
  typeof value === 'string' && value ? `${value.slice(0, 10).split('-').reverse().join('.')}.` : '';
const percent = (value: unknown): string =>
  typeof value === 'number' ? `${value.toLocaleString('sr-RS')} %` : '';

/** `12.11.2026.: 6 %`: one decision of the National Bank. */
export const RateRow = make(['rate'], 'Stopa', (row, text) =>
  row.from ? `${dayOf(row.from)}: ${percent(row.rate)}` : text,
);

/** `12.01.2027., čeka proveru`: a meeting that decides on the rate. */
export const MeetingRow = make(['day'], 'Sednica', (row, text) =>
  row.day ? `${dayOf(row.day)}${row.checked ? ', provereno' : ', čeka proveru'}` : text,
);

/** `09.2026.: bruto 164.746`: a published average salary. */
export const WageRow = make(['month'], 'Mesec', (row, text) =>
  row.month
    ? `${dayOf(row.month).slice(3)}: bruto ${Number(row.gross ?? 0).toLocaleString('sr-RS')}`
    : text,
);

/** `Neto: Ustavni sud, Už-6583/2012 (nije provereno)`. */
export const ViewRow = make(['title'], 'Izvor', (row, text) =>
  [
    row.side === 'net' ? 'Neto: ' : 'Bruto: ',
    text,
    row.checked === true ? '' : ' (nije provereno)',
  ].join(''),
);

/** `Koliko klijenata imate? [klijenti]`: the mark another question may name. */
export const AskedRow = make(['text'], 'Pitanje', (row, text) =>
  typeof row.key === 'string' && row.key ? `${text} [${row.key}]` : text,
);

/** `Penzija [penzija]` */
export const ChoiceRow = make(['label'], 'Odgovor', (row, text) =>
  typeof row.key === 'string' && row.key ? `${text} [${row.key}]` : text,
);

/** `Poslednji dan je pre prvog dana.`: a warning by what it says. */
export const CheckRow = make(['message', 'field'], 'Upozorenje');

/** `/blog`: a page known by its address. */
export const PathRow = make(['path'], 'Strana');

/** `3. Kako se kupuje`: an article of a legal text, with its number. */
export function ArticleLabel() {
  const { data, rowNumber } = useRowLabel<Record<string, unknown>>();
  const at = String((rowNumber ?? 0) + 1);
  const heading = typeof data?.heading === 'string' ? data.heading.trim() : '';
  return <span>{heading ? `${at}. ${heading}` : `Član ${at}`}</span>;
}
