import type { CollectionAfterChangeHook, GlobalAfterChangeHook } from 'payload';

/**
 * Who changed which setting, when, and what it said before.
 *
 * Settings decide what documents print and what e-mail goes where, so a
 * wrong one is found days later by its effect rather than at the moment it
 * was saved. This writes down every change to one, field by field, so the
 * question "when did the account number change" has an answer.
 *
 * Secrets are not settings and are not here: keys live in the server's
 * environment, and nothing in this log can hold one.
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

async function record(options: {
  req: { payload: { create: (args: unknown) => Promise<unknown> }; user?: unknown };
  where: string;
  changes: Change[];
}): Promise<void> {
  if (!options.changes.length) return;
  const user = options.req.user as { id?: unknown } | null;
  try {
    await options.req.payload.create({
      collection: 'settingsChanges',
      data: {
        where: options.where,
        by: user?.id ? Number(user.id) : null,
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
    await record({
      req: req as never,
      where: slug,
      changes: differences(
        previousDoc as Record<string, unknown> | undefined,
        doc as Record<string, unknown>,
      ),
    });
    return doc;
  };
}

/** For a collection whose rows are settings: the bank accounts. */
export function logRowChanges(slug: string): CollectionAfterChangeHook {
  return async ({ doc, previousDoc, req, operation }) => {
    const row = doc as Record<string, unknown>;
    await record({
      req: req as never,
      where: `${slug}#${String(row.id)}`,
      changes:
        operation === 'create'
          ? [{ field: '(new row)', before: '', after: say(row) }]
          : differences(previousDoc as Record<string, unknown> | undefined, row),
    });
    return doc;
  };
}
