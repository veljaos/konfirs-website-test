import type { Payload, Where } from 'payload';
import { formatDay } from '@/lib/i18n/format';
import { LEAD_KIND_META, type LeadKind } from '@/lib/forms/kinds';
import { LONGEST_RETENTION_DAYS } from '@/lib/academy/proctor/access';
import { parseStatutory, rateReminder } from '@/lib/calculators/statutory';
import { relationId } from '@/lib/payload/ids';
import { countUnread } from '@/lib/payload/unread';
import { addDays, calendarDay, type Day } from '@/lib/time/day';
import { addWorkingDays, dueInWorkingHours, type DaysOff } from '@/lib/time/working-days';
import { LEGAL_KEYS } from '@/lib/legal/documents';
import { inForce } from '@/lib/legal/store';
import { namesIn } from '@/lib/legal/text';
import { LEGAL_NAMES, legalValues } from '@/lib/legal/values';
import type { TodoKind } from './kinds';
import { REVIEWED } from './reviewed';
import { endOf, lastWorkingDayOfWeek, type Found } from './rules';

/**
 * Where the rows come from. Each reads the data as it is, so a row is there
 * while the thing is open and gone when it is done, and nobody keeps a list.
 */
export interface Context {
  payload: Payload;
  now: Date;
  today: Day;
  holidays: DaysOff;
  /** The number of days the settings give this kind. */
  days: (kind: TodoKind) => number;
  signingDays: number;
}

type Row = Record<string, unknown> & { id: number };
type Source = (context: Context) => Promise<Found[]>;

/** More than this of one kind is one problem, not two hundred. */
const MOST = 200;

async function rows(
  payload: Payload,
  collection: string,
  where: Where,
  options: { depth?: number; sort?: string; limit?: number } = {},
): Promise<Row[]> {
  const found = await payload.find({
    collection: collection as never,
    where,
    limit: options.limit ?? MOST,
    depth: options.depth ?? 0,
    sort: options.sort ?? 'createdAt',
    overrideAccess: true,
  });
  return found.docs as unknown as Row[];
}

const said = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const nameOf = (value: unknown): string =>
  typeof value === 'object' && value !== null ? said((value as { name?: unknown }).name) : '';
const titleOf = (value: unknown): string =>
  typeof value === 'object' && value !== null ? said((value as { title?: unknown }).title) : '';
const first = (name: string): string => name.split(/\s+/)[0] ?? '';
const at = (value: unknown): Date => new Date(String(value));
const doc = (collection: string, id: number) => `/admin/collections/${collection}/${String(id)}`;
const now = (moment: unknown) => [{ id: 'now', at: at(moment) }];

/** The account of the person who teaches each of these trainings. */
async function teachers(payload: Payload, courses: unknown[]): Promise<Map<number, number>> {
  const ids = [...new Set(courses.map(relationId))].filter((id): id is number => id !== null);
  const out = new Map<number, number>();
  if (!ids.length) return out;
  for (const one of await rows(payload, 'courses', { id: { in: ids } }, { depth: 1 })) {
    const user = relationId((one.instructor as { user?: unknown } | null)?.user);
    if (user !== null) out.set(one.id, user);
  }
  return out;
}

/** A newsletter and the figures somebody sent themselves want no answer. */
const NO_ANSWER: LeadKind[] = ['newsletter', 'kalkulator', 'academy-interest'];

const inquiries: Source = async ({ payload, holidays, days }) =>
  (
    await rows(payload, 'leads', {
      and: [{ status: { equals: 'new' } }, { kind: { not_in: NO_ANSWER } }],
    })
  ).map((one) => ({
    key: `inquiry:${String(one.id)}`,
    kind: 'inquiry',
    what: `Odgovorite na upit: ${LEAD_KIND_META[one.kind as LeadKind]?.label ?? 'Upit'}`,
    who: [said(one.name), said(one.company)].filter(Boolean).join(', '),
    firstName: first(said(one.name)),
    due: dueInWorkingHours(at(one.createdAt), days('inquiry'), holidays),
    href: doc('leads', one.id),
    button: 'Otvorite upit',
    owner: relationId(one.assignedTo),
    editors: true,
  }));

const certificates: Source = async ({ payload, holidays, signingDays }) =>
  (await rows(payload, 'certificates', { status: { in: ['queued', 'failed'] } }, { depth: 0 })).map(
    (one) => {
      const drawn = one.status !== 'failed';
      const from = calendarDay((one.requestedAt ?? one.createdAt) as string);
      return {
        key: `certificate:${String(one.id)}`,
        kind: 'certificate',
        what: `${drawn ? 'Potpišite' : 'Dokument nije nacrtan'}: ${
          one.kind === 'sertifikat' ? 'sertifikat' : 'potvrda'
        } za obuku „${said(one.courseTitle)}”`,
        who: said(one.holderName),
        firstName: first(said(one.holderName)),
        due: endOf(addWorkingDays(from, signingDays, holidays)),
        href: drawn ? '/admin/za-potpis' : doc('certificates', one.id),
        button: drawn ? 'Otvorite „Za potpis”' : 'Otvorite dokument',
        editors: true,
      };
    },
  );

/**
 * An exam somebody has to look at, and the recording that goes by itself
 * after forty-five days. Said when it is late and again before it goes.
 */
const recordings: Source = async ({ payload, days }) => {
  const kept = await payload.find({
    collection: 'proctorRecordings',
    where: { 'attempt.review.decidedAt': { exists: false } },
    limit: 2000,
    depth: 0,
    select: { attempt: true },
    overrideAccess: true,
  });
  const recorded = new Set(kept.docs.map((one) => relationId(one.attempt)));
  const attempts = await rows(
    payload,
    'testAttempts',
    {
      and: [
        { 'review.decidedAt': { exists: false } },
        { submittedAt: { exists: true } },
        {
          or: [
            { status: { equals: 'review' } },
            { id: { in: [...recorded].filter((id): id is number => id !== null) } },
          ],
        },
      ],
    },
    { depth: 1 },
  );
  const courseOf = (one: Row) => relationId((one.test as { course?: unknown } | null)?.course);
  const taught = await teachers(payload, attempts.map(courseOf));
  return attempts.map((one): Found => {
    const day = calendarDay(one.submittedAt as string);
    const due = endOf(addDays(day, days('recording')));
    const goes = addDays(day, LONGEST_RETENTION_DAYS);
    return {
      key: `recording:${String(one.id)}`,
      kind: 'recording',
      what: `${
        one.waitsForReading ? 'Pročitajte odgovore i dajte poene za ispit' : 'Pregledajte ispit'
      } „${titleOf(one.test)}”${
        recorded.has(one.id) ? `, snimak se briše ${formatDay(goes)}` : ''
      }`,
      who: nameOf(one.user),
      firstName: first(nameOf(one.user)),
      due,
      href: `/admin/pregled?pokusaj=${String(one.id)}`,
      button: 'Otvorite pregled',
      owner: taught.get(courseOf(one) ?? 0) ?? null,
      alerts: [
        { id: 'late', at: due },
        ...(recorded.has(one.id) ? [{ id: 'goes', at: endOf(addDays(goes, -10)) }] : []),
      ],
    };
  });
};

const withdrawals: Source = async ({ payload, today }) =>
  (await rows(payload, 'withdrawals', { state: { in: ['unmatched', 'open'] } })).map((one) => ({
    key: `withdrawal:${String(one.id)}`,
    kind: 'withdrawal',
    what:
      one.state === 'unmatched'
        ? 'Povežite izjavu o odustanku sa porudžbinom'
        : `Vratite novac po odustanku ${said(one.number)}`.trim(),
    who: said(one.name),
    firstName: first(said(one.name)),
    due: endOf(one.returnBy ? calendarDay(one.returnBy as string) : today),
    href: doc('withdrawals', one.id),
    button: 'Otvorite odustanak',
    alerts: now(one.createdAt),
  }));

/** First the answer, then the solution: one row, for whichever comes next. */
const complaints: Source = async ({ payload }) =>
  (await rows(payload, 'complaints', { state: { in: ['received', 'answered'] } })).map((one) => {
    const answered = one.state === 'answered';
    return {
      key: `complaint:${String(one.id)}:${answered ? 'solve' : 'answer'}`,
      kind: 'complaint',
      what: answered
        ? `Rešite reklamaciju ${said(one.number)}`
        : `Odgovorite na reklamaciju ${said(one.number)}`,
      who: said(one.name),
      firstName: first(said(one.name)),
      due: endOf(calendarDay((answered ? one.solveBy : one.answerBy) as string)),
      href: doc('complaints', one.id),
      button: 'Otvorite reklamaciju',
      alerts: answered ? undefined : now(one.createdAt),
    };
  });

const questions: Source = async ({ payload, holidays, days }) => {
  const asked = (
    await rows(payload, 'lessonQuestions', { answeredAt: { exists: false } }, { depth: 1 })
  ).filter((one) => !said(one.answer));
  const taught = await teachers(
    payload,
    asked.map((one) => one.course),
  );
  return asked.map((one) => ({
    key: `question:${String(one.id)}`,
    kind: 'question',
    what: `Odgovorite na pitanje uz lekciju „${titleOf(one.lesson)}”`,
    who: nameOf(one.user),
    firstName: first(nameOf(one.user)),
    due: dueInWorkingHours(at(one.askedAt ?? one.createdAt), days('question'), holidays),
    href: doc('lessonQuestions', one.id),
    button: 'Otvorite pitanje',
    owner: taught.get(relationId(one.course) ?? 0) ?? null,
    editors: true,
  }));
};

/** What the site does by itself within the hour is not yet anybody's work. */
const HOUR = 3_600_000;

const payments: Source = async ({ payload, now: moment }) => {
  const out: Found[] = [];
  for (const one of await rows(payload, 'payments', { status: { equals: 'unmatched' } })) {
    out.push({
      key: `payment:${String(one.id)}`,
      kind: 'payment',
      what: `Povežite uplatu: ${said(one.title)}`,
      who: said(one.payerName),
      due: endOf(calendarDay(one.createdAt as string)),
      href: doc('payments', one.id),
      button: 'Otvorite uplatu',
      editors: true,
      alerts: now(one.createdAt),
    });
  }

  const before = new Date(moment.getTime() - HOUR).toISOString();
  const paid = await rows(
    payload,
    'orders',
    {
      and: [
        { status: { equals: 'paid' } },
        { 'buyer.pib': { exists: true } },
        { 'buyer.pib': { not_equals: '' } },
        { updatedAt: { less_than: before } },
      ],
    },
    { sort: '-paidAt', limit: 1000 },
  );
  if (paid.length) {
    const made = await payload.find({
      collection: 'invoices',
      where: {
        and: [{ series: { in: ['A', 'F'] } }, { order: { in: paid.map((one) => one.id) } }],
      },
      pagination: false,
      depth: 0,
      select: { order: true },
      overrideAccess: true,
    });
    const have = new Set(made.docs.map((one) => relationId(one.order)));
    for (const one of paid.filter((row) => !have.has(row.id) && !said(row.invoiceNumber))) {
      const when = one.paidAt ?? one.updatedAt;
      out.push({
        key: `invoice:${String(one.id)}`,
        kind: 'payment',
        what: `Plaćeno, a fakture nema: ${said(one.proformaNumber)}`,
        who: said((one.buyer as { name?: unknown } | null)?.name),
        due: endOf(calendarDay(when as string)),
        href: doc('orders', one.id),
        button: 'Otvorite porudžbinu',
        alerts: now(when),
      });
    }
  }

  const waiting = await rows(payload, 'invoices', {
    and: [
      { series: { in: ['A', 'F'] } },
      { sentAt: { exists: false } },
      { createdAt: { less_than: before } },
    ],
  });
  for (const one of waiting) {
    const sef = (one.sef ?? {}) as { required?: boolean; status?: string };
    const refused = sef.status === 'greska';
    out.push({
      key: `sending:${String(one.id)}`,
      kind: 'payment',
      what: sef.required
        ? `${refused ? 'SEF je odbio fakturu' : 'Faktura čeka slanje na SEF'} ${said(one.number)}`
        : `Faktura nije poslata: ${said(one.number)}`,
      due: endOf(calendarDay(one.createdAt as string)),
      href: sef.required ? '/admin/sef' : doc('invoices', one.id),
      button: sef.required ? 'Otvorite SEF' : 'Otvorite fakturu',
      editors: true,
      alerts: now(one.createdAt),
    });
  }
  return out;
};

const receipts: Source = async ({ payload }) =>
  (
    await rows(payload, 'orders', {
      and: [
        { status: { equals: 'paid' } },
        { requiresFiscalReceipt: { equals: true } },
        { fiscalReceiptSentAt: { exists: false } },
        { fiscalReceiptRef: { exists: false } },
      ],
    })
  ).map((one) => {
    const name = said((one.buyer as { name?: unknown } | null)?.name);
    return {
      key: `receipt:${String(one.id)}`,
      kind: 'receipt',
      what: `Dodajte fiskalni račun: ${said(one.proformaNumber)}`,
      who: name,
      firstName: first(name),
      due: endOf(calendarDay((one.paidAt ?? one.updatedAt) as string)),
      href: doc('orders', one.id),
      button: 'Otvorite porudžbinu',
    };
  });

const endings: Source = async ({ payload, today, days }) => {
  const active = await rows(
    payload,
    'subscriptions',
    { and: [{ status: { equals: 'active' } }, { validUntil: { exists: true } }] },
    { depth: 1, limit: 2000 },
  );
  const until = (one: Row) => calendarDay(one.validUntil as string);
  const lasts = (one: Row) =>
    active.some(
      (other) =>
        other.id !== one.id &&
        relationId(other.user) === relationId(one.user) &&
        relationId(other.plan) === relationId(one.plan) &&
        until(other) > until(one),
    );
  return active
    .filter((one) => until(one) >= today && addDays(until(one), -days('ending')) <= today)
    .filter((one) => !lasts(one))
    .map((one) => {
      const places = Number(one.places ?? 1);
      return {
        key: `ending:${String(one.id)}:${until(one)}`,
        kind: 'ending',
        what: `Ističe pretplata „${nameOf(one.plan)}”${
          places > 1 ? `, broj osoba: ${String(places)}` : ''
        }`,
        who: nameOf(one.user),
        firstName: first(nameOf(one.user)),
        due: endOf(until(one)),
        href: doc('subscriptions', one.id),
        button: 'Otvorite pretplatu',
      };
    });
};

const unread: Source = async ({ payload, today, holidays }) => {
  const { total } = await countUnread(payload);
  if (!total) return [];
  return [
    {
      key: 'unread',
      kind: 'unread',
      what: `Tekstovi koji čekaju da ih pročitate: ${String(total)}`,
      due: endOf(lastWorkingDayOfWeek(today, holidays)),
      href: '/admin#neprocitano',
      button: 'Pogledajte spisak',
      editors: true,
      weekly: true,
    },
  ];
};

const figures: Source = async ({ payload, today, days }) => {
  const out: Found[] = [];
  const add = (key: string, what: string, due: Day, href: string, button: string) =>
    out.push({
      key: `figures:${key}`,
      kind: 'figures',
      what,
      due: endOf(due),
      href,
      button,
      editors: true,
    });

  const [parameters, statutory] = (await Promise.all([
    payload.findGlobal({ slug: 'calculatorParameters', depth: 0, overrideAccess: true }),
    payload.findGlobal({ slug: 'statutoryFigures', depth: 0, overrideAccess: true }),
  ])) as unknown as [Record<string, unknown>, Record<string, unknown>];
  const years = (parameters.years as Record<string, unknown>[] | undefined) ?? [];
  const thisYear = Number(today.slice(0, 4));
  const soon = Number(addDays(today, days('figures')).slice(0, 4));

  for (const year of new Set([thisYear, soon])) {
    const label = `${String(year)}.`;
    const starts = `${String(year)}-01-01`;
    const values = '/admin/globals/calculatorParameters';
    const row = years.find((one) => Number(one.year) === year);
    if (!row) {
      add(`${String(year)}`, `Upišite vrednosti za ${label}`, starts, values, 'Upišite vrednosti');
    } else {
      if (row.confirmed !== true) {
        add(
          `${String(year)}`,
          `Potvrdite vrednosti za ${label}`,
          starts,
          values,
          'Otvorite vrednosti',
        );
      }
      const salary = (row.salary ?? {}) as { minimumWage?: unknown };
      if (!salary.minimumWage) {
        const what = `Upišite minimalnu cenu rada za ${label}`;
        add(`wage-${String(year)}`, what, starts, values, 'Upišite minimalac');
      }
      const flat = (row.flatTax ?? {}) as { activities?: unknown[] };
      if (!flat.activities?.length) {
        const what = `Upišite šifre delatnosti i osnovice za paušal za ${label}`;
        add(`codes-${String(year)}`, what, starts, values, 'Upišite šifre');
      }
    }
    const holidays = await payload.count({
      collection: 'holidays',
      where: {
        and: [
          { date: { greater_than: `${String(year - 1)}-12-31T12:00:00.000Z` } },
          { date: { less_than: `${String(year)}-12-31T12:00:00.000Z` } },
        ],
      },
      overrideAccess: true,
    });
    if (!holidays.totalDocs) {
      const what = `Upišite neradne dane za ${label}`;
      add(`holidays-${String(year)}`, what, starts, '/admin/collections/holidays', 'Upišite dane');
    }
  }

  const table = '/admin/globals/statutoryFigures';
  const live = parseStatutory(statutory);
  // The average of a month is out by the end of the second month after it,
  // so on the first of a month the third one back has to be there.
  const month = `${today.slice(0, 7)}-01`;
  const expected = monthsBack(today.slice(0, 7), 3);
  const newest = live.averageWages.at(-1)?.month ?? '';
  if (newest < expected) {
    const what = `Upišite prosečnu zaradu, poslednja je za ${newest.split('-').reverse().join('.')}.`;
    add(`average-${expected}`, what, month, table, 'Upišite zaradu');
  }
  const reminder = rateReminder(live.meetings, today);
  if (reminder?.kind === 'check') {
    const what = `Proverite referentnu stopu NBS posle sednice ${formatDay(reminder.day)}`;
    add(`rate-${reminder.day}`, what, reminder.day, table, 'Otvorite stope');
  } else if (reminder?.kind === 'no-date') {
    add('rate', 'Upišite dan sledeće sednice NBS', today, table, 'Upišite dan');
  }
  return out;
};

/** `2027-02`, three months back: `2026-11`. */
export function monthsBack(month: string, count: number): string {
  const [year = 0, number = 1] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number - 1 - count, 1)).toISOString().slice(0, 7);
}

const reviews: Source = async ({ payload, today, days }) => {
  const until = `${addDays(today, days('review'))}T12:00:00.000Z`;
  const out: Found[] = [];
  for (const [collection, label] of Object.entries(REVIEWED)) {
    for (const one of await rows(payload, collection, {
      or: [{ lawChanged: { equals: true } }, { reviewBy: { less_than_equal: until } }],
    })) {
      const changed = one.lawChanged === true;
      const name = said(one.title) || said(one.name) || said(one.term);
      out.push({
        key: `review:${collection}:${String(one.id)}`,
        kind: 'review',
        what: `${changed ? 'Propis je promenjen' : 'Pregledajte ponovo'}: ${name} (${label})`,
        due: endOf(
          one.reviewBy ? calendarDay(one.reviewBy as string) : calendarDay(one.updatedAt as string),
        ),
        href: doc(collection, one.id),
        button: 'Otvorite tekst',
        editors: true,
      });
    }
  }
  // A published text keeps the figures it was published with. When a setting
  // says something else today, the text is no longer true.
  const current = await legalValues(payload);
  const published = (await rows(payload, 'legalTexts', { _status: { equals: 'published' } })).map(
    (row) => ({ ...row, validFrom: calendarDay(row.validFrom as string) }),
  );
  for (const key of LEGAL_KEYS) {
    const one = inForce(
      published.filter((row) => (row as Row).document === key),
      today,
    ) as (Row & { validFrom: Day }) | null;
    if (!one) continue;
    const then = (one.values ?? {}) as Record<string, string>;
    const changed = namesIn(JSON.stringify([one.lead, one.articles])).filter(
      (name) => current[name] && then[name] && current[name] !== then[name],
    );
    if (!changed.length) continue;
    out.push({
      key: `review:legalTexts:${String(one.id)}:values`,
      kind: 'review',
      what: `Podešavanje se više ne slaže sa tekstom: ${said(one.title)}`,
      who: changed
        .map(
          (name) =>
            `${LEGAL_NAMES[name] ?? name}: ${String(then[name])} → ${String(current[name])}`,
        )
        .join('; '),
      due: endOf(today),
      href: doc('legalTexts', one.id),
      button: 'Otvorite tekst',
    });
  }
  return out;
};

/** What each job on the server is for, as the row says it. */
export const JOB_NAMES: Record<string, string> = {
  'exchange-rates': 'preuzimanje kursne liste',
  'company-register': 'preuzimanje registra privrednih društava',
  'proctor-cleanup': 'brisanje snimaka ispita',
  'exam-sweep': 'zatvaranje napuštenih ispita',
  'academy-mail': 'pitanja posle obuke i obaveštenja o ispravkama',
  'final-invoices': 'izdavanje konačnih faktura',
  'pending-invoices': 'slanje faktura',
  'legal-texts': 'objavljivanje pravnih tekstova',
  'search-retention': 'brisanje podataka kojima je istekao rok',
  'inquiry-retention': 'brisanje starih upita',
  'program-waitlist': 'obaveštavanje onih koji čekaju program',
  purchases: 'slanje ugovora i otvaranje pristupa',
  'video-encode': 'priprema video snimka lekcije',
  'index-now': 'javljanje pretraživačima',
  reminders: 'slanje podsetnika',
};

const failedJobs: Source = async ({ payload }) => {
  const failed = await rows(
    payload,
    'payload-jobs',
    { and: [{ hasError: { equals: true } }, { completedAt: { exists: false } }] },
    { sort: '-updatedAt' },
  );
  const out: Found[] = [];
  const seen = new Set<string>();
  for (const one of failed) {
    const task = said(one.taskSlug);
    if (!task || seen.has(task)) continue;
    seen.add(task);
    // The same job went through later, so whatever it was is over.
    const after = await payload.count({
      collection: 'payload-jobs' as never,
      where: {
        and: [
          { taskSlug: { equals: task } },
          { hasError: { not_equals: true } },
          { completedAt: { greater_than: one.updatedAt } },
        ],
      } as Where,
      overrideAccess: true,
    });
    if (after.totalDocs) continue;
    out.push({
      key: `job:${String(one.id)}`,
      kind: 'job',
      what: `Nije uspelo: ${JOB_NAMES[task] ?? task}`,
      who: String((one.error as { message?: unknown } | null)?.message ?? '').slice(0, 160),
      due: endOf(calendarDay(one.updatedAt as string)),
      href: doc('payload-jobs', one.id),
      button: 'Pogledajte grešku',
      closable: true,
    });
  }
  return out;
};

const undelivered: Source = async ({ payload }) => {
  const out: Found[] = [];
  for (const one of await rows(payload, 'undeliveredMail', { resolvedAt: { exists: false } })) {
    out.push({
      key: `mail:${String(one.id)}`,
      kind: 'mail',
      what: `Imejl nije otišao: ${said(one.about)}`,
      who: said(one.to),
      due: endOf(calendarDay(one.createdAt as string)),
      href: doc('undeliveredMail', one.id),
      button: 'Pogledajte zašto',
      closable: true,
      // A mail about a mail that is itself about reminders goes nowhere.
      alerts: one.tag === 'za-uraditi' ? [] : now(one.createdAt),
    });
  }
  const contracts = await rows(payload, 'orders', {
    and: [
      { 'right.applies': { equals: true } },
      { 'right.contractSentAt': { exists: false } },
      { 'right.contractProblem': { exists: true } },
      { status: { not_equals: 'cancelled' } },
    ],
  });
  for (const one of contracts) {
    if (!said((one.right as { contractProblem?: unknown } | null)?.contractProblem)) continue;
    const name = said((one.buyer as { name?: unknown } | null)?.name);
    out.push({
      key: `contract:${String(one.id)}`,
      kind: 'mail',
      what: `Ugovor nije otišao, pa je pristup zatvoren: ${said(one.proformaNumber)}`,
      who: name,
      firstName: first(name),
      due: endOf(calendarDay(one.createdAt as string)),
      href: doc('orders', one.id),
      button: 'Otvorite porudžbinu',
      alerts: now(one.createdAt),
    });
  }
  return out;
};

/** Where `scripts/backup.sh` writes down that it has taken one. */
export const BACKUP_KEY = 'last-backup';

const backups: Source = async ({ payload, today, days, now: moment }) => {
  // A machine that runs no jobs is a copy, and a copy is not backed up.
  if (process.env.NODE_ENV !== 'production' || process.env.RUN_JOBS === 'false') return [];
  const kept = await payload.kv.get<{ at?: string }>(BACKUP_KEY);
  const taken = kept?.at ? at(kept.at) : null;
  const age = taken ? moment.getTime() - taken.getTime() : Infinity;
  if (age < days('backup') * 24 * HOUR) return [];
  const due = taken ? addDays(calendarDay(taken), days('backup')) : today;
  return [
    {
      key: `backup:${taken ? calendarDay(taken) : 'none'}`,
      kind: 'backup',
      what: taken
        ? `Poslednja rezervna kopija je od ${formatDay(calendarDay(taken))}`
        : 'Rezervna kopija još nijednom nije napravljena',
      due: endOf(due),
      href: '/admin/globals/todo',
      button: 'Kako se pravi',
    },
  ];
};

const own: Source = async ({ payload }) =>
  (await rows(payload, 'tasks', { doneAt: { exists: false } }, { sort: 'due' })).map((one) => ({
    // The date is in the key: the next month's duty is a new one.
    key: `own:${String(one.id)}:${calendarDay(one.due as string)}`,
    kind: 'own',
    what: said(one.title),
    who: said(one.forWhom),
    due: endOf(calendarDay(one.due as string)),
    href: doc('tasks', one.id),
    button: 'Otvorite',
    owner: relationId(one.assignedTo),
    editors: true,
    closable: true,
  }));

export const SOURCES: Record<TodoKind, Source> = {
  inquiry: inquiries,
  certificate: certificates,
  recording: recordings,
  withdrawal: withdrawals,
  complaint: complaints,
  question: questions,
  payment: payments,
  receipt: receipts,
  ending: endings,
  unread,
  figures,
  review: reviews,
  job: failedJobs,
  mail: undelivered,
  backup: backups,
  own,
};
