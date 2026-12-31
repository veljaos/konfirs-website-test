import type { Payload } from 'payload';
import { isAdmin, isEditor, type Role } from '@/lib/access';
import { BUNDLED_TABLE, holidayTable, parseHolidays } from '@/lib/deadlines';
import { relationId } from '@/lib/payload/ids';
import { calendarDay, today } from '@/lib/time/day';
import type { DaysOff } from '@/lib/time/working-days';
import { KIND_META, TODO_KINDS, type TodoKind } from './kinds';
import { inOrder, withState, type Found, type Item, type State } from './rules';
import { SOURCES, type Context } from './sources';

export interface KindSettings {
  show: boolean;
  mail: boolean;
  days: number;
  to: string | null;
}
export interface TodoSettings {
  address: string;
  time: string;
  most: number;
  morning: boolean;
  atOnce: boolean;
  kinds: Record<TodoKind, KindSettings>;
}

export function readSettings(row: Record<string, unknown> | null | undefined): TodoSettings {
  const written = new Map(
    ((row?.kinds as Record<string, unknown>[] | undefined) ?? []).map((one) => [one.kind, one]),
  );
  const kinds = Object.fromEntries(
    TODO_KINDS.map((kind) => {
      const one = written.get(kind);
      return [
        kind,
        {
          show: one?.show !== false,
          mail: one?.mail !== false,
          days: typeof one?.days === 'number' ? one.days : (KIND_META[kind].days?.value ?? 0),
          to: typeof one?.to === 'string' && one.to.trim() ? one.to.trim() : null,
        },
      ];
    }),
  ) as Record<TodoKind, KindSettings>;
  return {
    address: (typeof row?.address === 'string' && row.address.trim()) || 'office@konfirs.com',
    time: typeof row?.time === 'string' && /^\d\d:\d\d$/.test(row.time) ? row.time : '08:00',
    most: typeof row?.most === 'number' && row.most > 0 ? row.most : 10,
    morning: row?.morning !== false,
    atOnce: row?.atOnce !== false,
    kinds,
  };
}

export interface TodoList {
  /** In order, the postponed ones included and marked. */
  items: Item[];
  settings: TodoSettings;
  holidays: DaysOff;
  /** What could not be read, said rather than left out. */
  broken: TodoKind[];
}

export async function todoList(payload: Payload, now: Date = new Date()): Promise<TodoList> {
  const read = { depth: 0, overrideAccess: true } as const;
  const [global, academy, holidayRows, states] = await Promise.all([
    payload.findGlobal({ slug: 'todo', ...read }),
    payload.findGlobal({ slug: 'academy', ...read }),
    payload.find({ collection: 'holidays', pagination: false, ...read }),
    payload.find({ collection: 'todoStates', pagination: false, ...read }),
  ]);
  const entries = parseHolidays(holidayRows.docs);
  const table = (entries.length ? holidayTable(entries) : BUNDLED_TABLE).days;
  const settings = readSettings(global as unknown as Record<string, unknown>);
  const context: Context = {
    payload,
    now,
    today: today(now),
    holidays: table,
    days: (kind) => settings.kinds[kind].days,
    signingDays: academy.signingDays ?? 3,
  };

  const broken: TodoKind[] = [];
  const found = await Promise.all(
    TODO_KINDS.filter((kind) => settings.kinds[kind].show).map((kind) =>
      SOURCES[kind](context).catch((error: unknown): Found[] => {
        // One kind that cannot be read must not hide the other fourteen.
        payload.logger.error({ err: error }, `Za uraditi: ${kind}`);
        broken.push(kind);
        return [];
      }),
    ),
  );
  const known = new Map<string, State>(
    states.docs.map((one) => [
      one.key,
      {
        until: one.until ? calendarDay(one.until) : null,
        assignedTo: relationId(one.assignedTo),
        closed: one.closed,
        mailed: Array.isArray(one.mailed) ? one.mailed.map(String) : [],
      },
    ]),
  );
  const items = found
    .flat()
    .map((one) => withState(one, known.get(one.key), now))
    .filter((one): one is Item => one !== null)
    .sort(inOrder);
  return { items, settings, holidays: table, broken };
}

/** What this person may see: an editor what is theirs to do, an admin all. */
export function visibleTo(
  items: Item[],
  viewer: { id: number | string; roles?: Role[] | null } | null,
): Item[] {
  if (isAdmin(viewer)) return items;
  if (!viewer || !isEditor(viewer)) return [];
  return items.filter((one) => one.editors || String(one.owner) === String(viewer.id));
}

/** Writes over what people did with a row, keeping the rest of it. */
export async function changeState(
  payload: Payload,
  key: string,
  change: {
    until?: string | null;
    assignedTo?: number | null;
    closed?: boolean;
    mailed?: string[];
  },
): Promise<void> {
  const { docs } = await payload.find({
    collection: 'todoStates',
    where: { key: { equals: key } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const existing = docs[0];
  if (existing) {
    await payload.update({
      collection: 'todoStates',
      id: existing.id,
      data: change,
      overrideAccess: true,
    });
  } else {
    await payload.create({
      collection: 'todoStates',
      data: { key, ...change },
      overrideAccess: true,
    });
  }
}
