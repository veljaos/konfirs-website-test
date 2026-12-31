import type { CollectionAfterChangeHook, GlobalAfterChangeHook } from 'payload';
import { FIELD_LABELS } from '../i18n/field-labels';

/**
 * Who changed which setting, when, and what it said before.
 *
 * Settings decide what documents print and what e-mail goes where, so a
 * wrong one is found days later by its effect rather than at the moment it
 * was saved. This writes down every change to one, field by field, so the
 * question "when did the account number change" has an answer.
 *
 * A key of another service is not here either: "Veze i ključevi" writes that
 * one was entered, changed or deleted, and never what it is.
 */

const MAX_VALUE = 2000;

/** Fields that say nothing about a change and would fill the log. */
const IGNORED = new Set(['updatedAt', 'createdAt', 'id', 'globalType', '_status']);

function say(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value.slice(0, MAX_VALUE);
  try {
    return JSON.stringify(value).slice(0, MAX_VALUE);
  } catch {
    return String(value).slice(0, MAX_VALUE);
  }
}

interface Change {
  field: string;
  before: string;
  after: string;
}

/** Which top-level fields differ, and how. */
export function differences(
  before: Record<string, unknown> | undefined,
  after: Record<string, unknown>,
): Change[] {
  const fields = new Set([...Object.keys(before ?? {}), ...Object.keys(after)]);
  const changes: Change[] = [];
  for (const field of fields) {
    if (IGNORED.has(field)) continue;
    const was = say(before?.[field]);
    const now = say(after[field]);
    if (was !== now) changes.push({ field, before: was, after: now });
  }
  return changes;
}

/**
 * Where a change happened, in words.
 *
 * The log used to write the slug: "academy", "codeLists#1", "holidays#11".
 * That is what the database calls the place, and nobody reading a log knows
 * what it means. This writes what the admin calls it, and names the row.
 */
const PLACES: Record<string, string> = {
  academy: 'Akademija',
  todo: 'Podsetnici',
  billing: 'Naplata',
  calculatorParameters: 'Vrednosti za kalkulatore',
  statutoryFigures: 'Kamata i otpremnina',
  deadlines: 'Kalendar rokova',
  siteSettings: 'Podešavanja sajtova',
  bankAccounts: 'Bankovni računi',
  holidays: 'Neradni dani',
  codeLists: 'Šifarnici',
};

export function placeOf(slug: string, row?: Record<string, unknown>): string {
  const place = PLACES[slug] ?? slug;
  if (!row) return place;
  const named =
    [row.name, row.title, row.number, row.slug].find(
      (one) => typeof one === 'string' && one.trim(),
    ) ?? row.id;
  return named ? `${place} → ${String(named)}` : place;
}

/** The Serbian name of a field, so the log says what was changed. */
function fieldName(slug: string, field: string): string {
  if (field === '(new row)') return 'Nov red';
  return FIELD_LABELS[field] ?? field;
}

export async function recordChange(options: {
  req: { payload: { create: (args: unknown) => Promise<unknown> }; user?: unknown };
  where: string;
  changes: Change[];
}): Promise<void> {
  if (!options.changes.length) return;
  const user = options.req.user as { id?: unknown; name?: unknown; email?: unknown } | null;
  // The name as well as the link: a log read at depth 0 would otherwise show
  // the number of a row, and a log read after that account is deleted would
  // show nothing at all.
  const byName =
    (typeof user?.name === 'string' && user.name.trim()) ||
    (typeof user?.email === 'string' && user.email.trim()) ||
    'početno punjenje';
  try {
    await options.req.payload.create({
      collection: 'settingsChanges',
      data: {
        where: options.where,
        by: user?.id ? Number(user.id) : null,
        byName,
        changes: options.changes,
      },
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
  } catch (error) {
    // A log that refuses a save would be worse than a gap in the log.
    console.warn('[settings] the change was not written down:', error);
  }
}

/** For a global: siteSettings, billing, academy, and the yearly figures. */
export function logGlobalChanges(slug: string): GlobalAfterChangeHook {
  return async ({ doc, previousDoc, req }) => {
    await recordChange({
      req: req as never,
      where: placeOf(slug),
      changes: differences(
        previousDoc as Record<string, unknown> | undefined,
        doc as Record<string, unknown>,
      ).map((change) => ({
        ...change,
        // That it changed is worth a line; the number in it is not.
        ...(change.field === 'whatsapp'
          ? { before: change.before ? 'upisana' : '', after: change.after ? 'upisana' : '' }
          : {}),
        field: fieldName(slug, change.field),
      })),
    });
    return doc;
  };
}

/** For a collection whose rows are settings: the bank accounts. */
export function logRowChanges(slug: string): CollectionAfterChangeHook {
  return async ({ doc, previousDoc, req, operation }) => {
    const row = doc as Record<string, unknown>;
    await recordChange({
      req: req as never,
      where: placeOf(slug, row),
      changes: (operation === 'create'
        ? [{ field: '(new row)', before: '', after: say(row) }]
        : differences(previousDoc as Record<string, unknown> | undefined, row)
      ).map((change) => ({ ...change, field: fieldName(slug, change.field) })),
    });
    return doc;
  };
}
